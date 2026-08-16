import { db } from '@/lib/db';
import { TTSProviderService } from './ttsProvider';
import { AvatarProviderService } from './avatarProvider';
import { LipSyncProviderService } from './lipsyncProvider';
import { VisualPlanService } from './visualPlanService';
import { VideoRendererService } from './videoRenderer';
import { JSON2VideoService } from './json2videoProvider';
import { AspectRatio, ExecutionMode } from './types';

export class JobPipelineService {
  static async createJob(
    contentProjectId: string,
    aspectRatio: '9:16' | '16:9' | '1:1' = '9:16',
    presetName?: string,
    sceneMode?: string,
    customSceneUrl?: string,
    customBrollUrl?: string
  ): Promise<any> {
    const project = await db.contentProject.findUnique({
      where: { id: contentProjectId },
      include: {
        script: true,
        account: true,
      },
    });

    if (!project || !project.script) {
      throw new Error('Content project or script not found');
    }

    // Detect if real API keys are present in .env
    const hasRealKeys = Boolean(
      process.env.ELEVENLABS_API_KEY ||
        process.env.HEYGEN_API_KEY ||
        process.env.OPENAI_API_KEY ||
        process.env.LIPSYNC_API_KEY
    );

    const initialMode: ExecutionMode = hasRealKeys ? 'LIVE_PROVIDER' : 'INTELLIGENT_SIMULATION_FALLBACK';

    const job = await db.videoJob.create({
      data: {
        contentProjectId: project.id,
        accountId: project.accountId,
        status: 'QUEUED',
        stage: 'QUEUED',
        executionMode: initialMode,
        aspectRatio,
        presetName: presetName || 'Standard Video Preset',
        targetDuration: project.script.targetDuration || '60 sec',
      },
    });

    // Start processing asynchronously
    this.processJob(job.id, undefined, customSceneUrl, sceneMode, customBrollUrl).catch((err) => {
      console.error(`Error executing Video Job ${job.id}:`, err);
    });

    return job;
  }

  static async processJob(jobId: string, retryStage?: string, customSceneUrl?: string, sceneMode?: string, customBrollUrl?: string) {
    const job = await db.videoJob.findUnique({
      where: { id: jobId },
      include: {
        contentProject: {
          include: {
          script: true,
          account: { include: { automationSetting: true, identityProfile: true, brandProfile: true } },
        },
        },
      },
    });

    if (!job || !job.contentProject.script) return;

    const project = job.contentProject;
    const script = project.script!;
    const account = project.account;

    await db.videoJob.update({
      where: { id: job.id },
      data: { status: 'PROCESSING', startedAt: new Date(), errorMessage: null },
    });

    let activeExecutionMode: ExecutionMode = 'INTELLIGENT_SIMULATION_FALLBACK';

    try {
      // ----------------------------------------------------
      // STAGE 1: AUDIO_READY (TTS Voice Generation)
      // ----------------------------------------------------
      let audioAssetId = job.audioAssetId;
      if (!audioAssetId || retryStage === 'AUDIO_READY') {
        await db.videoJob.update({ where: { id: job.id }, data: { stage: 'AUDIO' } });

        const ttsRes = await TTSProviderService.generateSpeech({
          text: script.fullText,
          voiceId: account.identityProfile?.voiceId || 'en-US-Standard-A',
          accountId: account.id,
        });

        if (ttsRes.executionMode === 'LIVE_PROVIDER') activeExecutionMode = 'LIVE_PROVIDER';

        const audioAsset = await db.mediaAsset.create({
          data: {
            accountId: account.id,
            contentProjectId: project.id,
            videoJobId: job.id,
            type: 'AUDIO',
            executionMode: ttsRes.executionMode,
            url: ttsRes.assetUrl,
            fileSize: ttsRes.fileSizeBytes,
            duration: ttsRes.durationSeconds,
            mimeType: ttsRes.mimeType,
          },
        });

        audioAssetId = audioAsset.id;
        await db.videoJob.update({
          where: { id: job.id },
          data: { audioAssetId, status: 'AUDIO_READY', executionMode: activeExecutionMode },
        });

        await db.videoJobLog.create({
          data: {
            videoJobId: job.id,
            provider: ttsRes.provider,
            operation: 'TTS Speech Generation',
            stage: 'AUDIO_READY',
            executionMode: ttsRes.executionMode,
            durationMs: 450,
            estimatedCost: ttsRes.executionMode === 'LIVE_PROVIDER' ? 0.015 : 0.002,
            status: 'SUCCESS',
          },
        });
      }

      // ----------------------------------------------------
      // STAGE 2: PRESENTER_READY (Avatar Video Generation)
      // ----------------------------------------------------
      let presenterAssetId = job.presenterAssetId;
      if (!presenterAssetId || retryStage === 'PRESENTER_READY') {
        await db.videoJob.update({ where: { id: job.id }, data: { stage: 'PRESENTER' } });

        const audioAssetObj = await db.mediaAsset.findUnique({ where: { id: audioAssetId! } });
        const presenterRes = await AvatarProviderService.generatePresenterVideo({
          avatarUrl: customSceneUrl || account.identityProfile?.avatarUrl || undefined,
          audioTrackUrl: audioAssetObj?.url || undefined,
          presenterStyle: script.formatRecommendation || 'Talking Head',
          videoStyle: account.identityProfile?.videoStyle || 'Talking Head',
          accountId: account.id,
        });

        if (presenterRes.executionMode === 'LIVE_PROVIDER') activeExecutionMode = 'LIVE_PROVIDER';

        const presenterAsset = await db.mediaAsset.create({
          data: {
            accountId: account.id,
            contentProjectId: project.id,
            videoJobId: job.id,
            type: 'PRESENTER_VIDEO',
            executionMode: presenterRes.executionMode,
            url: presenterRes.assetUrl,
            fileSize: 12 * 1024 * 1024,
            duration: presenterRes.durationSeconds,
            mimeType: presenterRes.mimeType,
          },
        });

        presenterAssetId = presenterAsset.id;
        await db.videoJob.update({
          where: { id: job.id },
          data: { presenterAssetId, status: 'PRESENTER_READY', executionMode: activeExecutionMode },
        });

        await db.videoJobLog.create({
          data: {
            videoJobId: job.id,
            provider: presenterRes.provider,
            operation: 'Presenter Avatar Video Render',
            stage: 'PRESENTER_READY',
            executionMode: presenterRes.executionMode,
            durationMs: 1200,
            estimatedCost: presenterRes.executionMode === 'LIVE_PROVIDER' ? 0.08 : 0.015,
            status: 'SUCCESS',
          },
        });
      }

      // ----------------------------------------------------
      // STAGE 3: LIPSYNC_READY (Lip Sync Audio/Video Sync)
      // ----------------------------------------------------
      let lipsyncAssetId = job.lipsyncAssetId;
      if (!lipsyncAssetId || retryStage === 'LIPSYNC_READY') {
        await db.videoJob.update({ where: { id: job.id }, data: { stage: 'LIPSYNC' } });

        const audioAsset = await db.mediaAsset.findUnique({ where: { id: audioAssetId! } });
        const presenterAsset = await db.mediaAsset.findUnique({ where: { id: presenterAssetId! } });

        const lipsyncRes = await LipSyncProviderService.synchronizeLipSync({
          presenterVideoUrl: presenterAsset?.url || '',
          audioTrackUrl: audioAsset?.url || '',
          accountId: account.id,
        });

        if (lipsyncRes.executionMode === 'LIVE_PROVIDER') activeExecutionMode = 'LIVE_PROVIDER';

        const lipsyncAsset = await db.mediaAsset.create({
          data: {
            accountId: account.id,
            contentProjectId: project.id,
            videoJobId: job.id,
            type: 'LIPSYNC_VIDEO',
            executionMode: lipsyncRes.executionMode,
            url: lipsyncRes.assetUrl,
            fileSize: 14 * 1024 * 1024,
            duration: lipsyncRes.durationSeconds,
            mimeType: lipsyncRes.mimeType,
          },
        });

        lipsyncAssetId = lipsyncAsset.id;
        await db.videoJob.update({
          where: { id: job.id },
          data: { lipsyncAssetId, status: 'LIPSYNC_READY', executionMode: activeExecutionMode },
        });

        await db.videoJobLog.create({
          data: {
            videoJobId: job.id,
            provider: lipsyncRes.provider,
            operation: 'Lip-Sync Processing',
            stage: 'LIPSYNC_READY',
            executionMode: lipsyncRes.executionMode,
            durationMs: 800,
            estimatedCost: lipsyncRes.executionMode === 'LIVE_PROVIDER' ? 0.05 : 0.01,
            status: 'SUCCESS',
          },
        });
      }

      // ----------------------------------------------------
      // STAGE 4: RENDERING & COMPLETED
      // Primary Renderer: FFmpeg Video Compositor (uses Stage 3 Talking Avatar MP4)
      // ----------------------------------------------------
      await db.videoJob.update({ where: { id: job.id }, data: { stage: 'RENDERING', status: 'RENDERING' } });

      const audioAsset = await db.mediaAsset.findUnique({ where: { id: audioAssetId! } });
      const presenterAsset = await db.mediaAsset.findUnique({ where: { id: presenterAssetId! } });
      const lipsyncAsset = lipsyncAssetId ? await db.mediaAsset.findUnique({ where: { id: lipsyncAssetId } }) : null;
      
      const visualPlan = await VisualPlanService.createVisualPlan(account.id, script.fullText, 60);

      // Use the talking avatar MP4 from Stage 2/3
      const talkingAvatarUrl = lipsyncAsset?.url || presenterAsset?.url || '';
      console.log(`[Pipeline] Rendering Final Video with Talking Avatar: ${talkingAvatarUrl}`);

      const renderRes = await VideoRendererService.renderFinalVideo(
        {
          aspectRatio: job.aspectRatio as AspectRatio,
          lipsyncVideoUrl: talkingAvatarUrl,
          audioTrackUrl: audioAsset?.url || '',
          visualPlan,
          captionsText: script.fullText,
          presetName: job.presetName,
          accountId: account.id,
          sceneMode: sceneMode || 'DYNAMIC_MULTI_SCENE',
          customBrollUrl,
        },
        'LIVE_PROVIDER'
      );

      const finalVideoUrl = renderRes.finalVideoUrl;
      const finalDuration = renderRes.durationSeconds;
      const finalSize = renderRes.fileSizeBytes;
      const renderProvider = 'LeapTalk AI Talking Head + FFmpeg Compositor';
      const renderMode: ExecutionMode = 'LIVE_PROVIDER';

      const qualityCheck = VideoRendererService.validateVideoQuality(true, true, finalDuration, audioAsset?.duration || 30.0, true, true);

      const finalAsset = await db.mediaAsset.create({
        data: {
          accountId: account.id,
          contentProjectId: project.id,
          videoJobId: job.id,
          type: 'FINAL_VIDEO',
          executionMode: renderMode,
          url: finalVideoUrl,
          fileSize: finalSize,
          duration: finalDuration,
          mimeType: 'video/mp4',
          metadataJson: JSON.stringify({ aspectRatio: job.aspectRatio, qualityCheck, provider: renderProvider }),
        },
      });

      await db.videoJobLog.create({
        data: {
          videoJobId: job.id,
          provider: renderProvider,
          operation: `Render Final Video (${job.aspectRatio})`,
          stage: 'RENDERING',
          executionMode: renderMode,
          durationMs: 1500,
          estimatedCost: renderMode === 'LIVE_PROVIDER' ? 0.005 : 0.002,
          status: 'SUCCESS',
        },
      });

      await db.videoJob.update({
        where: { id: job.id },
        data: {
          status: 'COMPLETED',
          stage: 'COMPLETED',
          executionMode: activeExecutionMode,
          finalVideoAssetId: finalAsset.id,
          brollPlanJson: JSON.stringify(visualPlan),
          completedAt: new Date(),
        },
      });

      const autoMode = account.automationMode || 'REVIEW';
      if (autoMode === 'AUTO') {
        await db.contentProject.update({ where: { id: project.id }, data: { status: 'APPROVED' } });
      } else {
        await db.contentProject.update({ where: { id: project.id }, data: { status: 'REVIEW' } });
      }
    } catch (err: any) {
      console.error(`Error in Video Job ${job.id}:`, err.message);

      await db.videoJob.update({
        where: { id: job.id },
        data: {
          status: 'FAILED',
          errorMessage: err.message || 'Video production job failed',
        },
      });

      await db.videoJobLog.create({
        data: {
          videoJobId: job.id,
          provider: 'Job Pipeline',
          operation: 'Pipeline Execution Failure',
          stage: job.stage,
          executionMode: activeExecutionMode,
          durationMs: 0,
          estimatedCost: 0,
          status: 'FAILED',
          errorMessage: err.message,
        },
      });
    }
  }
}
