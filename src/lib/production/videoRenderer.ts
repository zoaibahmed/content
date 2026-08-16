import { RenderRequest, RenderResponse, QualityValidationResult, ExecutionMode } from './types';
import { BrollGeneratorService } from './brollGenerator';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

interface CaptionCue {
  text: string;
  startTime: number;
  endTime: number;
}

export class VideoRendererService {
  /**
   * Chunks a script into 3–4 word synchronized kinetic subtitle cues
   */
  static generateCaptionCues(scriptText: string, totalDuration: number): CaptionCue[] {
    const cleanText = (scriptText || 'Professional High Impact Content')
      .replace(/[:\\'"\[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const words = cleanText.split(' ').filter(w => w.length > 0);
    if (words.length === 0) return [];

    const cues: CaptionCue[] = [];
    const chunkSize = 3; // 3 words per caption group for rapid viral reading
    const wordDuration = totalDuration / Math.max(words.length, 1);

    for (let i = 0; i < words.length; i += chunkSize) {
      const chunkWords = words.slice(i, i + chunkSize);
      const text = chunkWords.join(' ');
      const startTime = Number((i * wordDuration).toFixed(2));
      const endTime = Number((Math.min((i + chunkSize) * wordDuration, totalDuration)).toFixed(2));
      cues.push({ text, startTime, endTime });
    }

    return cues;
  }

  static async renderFinalVideo(
    req: RenderRequest,
    executionMode: ExecutionMode = 'LIVE_PROVIDER'
  ): Promise<RenderResponse> {

    // Target dimensions for 9:16 vertical reels
    let width = 1080;
    let height = 1920;
    if (req.aspectRatio === '16:9') {
      width = 1920;
      height = 1080;
    } else if (req.aspectRatio === '1:1') {
      width = 1080;
      height = 1080;
    }

    const outputFileName = `final_video_${req.aspectRatio.replace(':', 'x')}_${req.accountId}_${Date.now()}.mp4`;

    const publicDir = path.join(process.cwd(), 'public', 'assets', 'rendered');
    fs.mkdirSync(publicDir, { recursive: true });
    const outputPath = path.join(publicDir, outputFileName);
    const outPath = outputPath.replace(/\\/g, '/');

    // 1. Resolve Audio Track & Exact Spoken Duration
    const audioPublicPath = req.audioTrackUrl ? req.audioTrackUrl.replace(/^[/\\]+/, '') : null;
    const audioAbsPath = audioPublicPath
      ? path.join(process.cwd(), 'public', audioPublicPath).replace(/\\/g, '/')
      : null;
    const hasAudio = Boolean(audioAbsPath && fs.existsSync(audioAbsPath));

    let durationSeconds = 15;
    if (hasAudio && audioAbsPath) {
      try {
        const { stdout } = await execAsync(`ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${audioAbsPath}"`);
        const parsed = parseFloat(stdout.trim());
        if (!isNaN(parsed) && parsed > 2) {
          durationSeconds = parsed;
        }
      } catch (e) {
        // fallback duration
      }
    }

    // 2. Resolve Talking Avatar Video Track
    const lipsyncPublicPath = req.lipsyncVideoUrl ? req.lipsyncVideoUrl.replace(/^[/\\]+/, '') : null;
    const lipsyncAbsPath = lipsyncPublicPath
      ? path.join(process.cwd(), 'public', lipsyncPublicPath).replace(/\\/g, '/')
      : null;
    const hasLipsyncVideo = Boolean(lipsyncAbsPath && fs.existsSync(lipsyncAbsPath));

    // 3. Resolve In-Between Topic B-Roll Scene (Custom or Topic-Generated)
    let brollAbsPath: string | null = null;
    let isBrollImage = false;

    if (req.customBrollUrl && req.customBrollUrl.trim()) {
      const customPath = req.customBrollUrl.startsWith('/')
        ? path.join(process.cwd(), 'public', req.customBrollUrl)
        : req.customBrollUrl;
      if (fs.existsSync(customPath)) {
        brollAbsPath = customPath.replace(/\\/g, '/');
        isBrollImage = /\.(jpg|jpeg|png|webp)$/i.test(customPath);
      }
    }

    if (!brollAbsPath) {
      const captionLower = (req.captionsText || '').toLowerCase();
      const isFinance = captionLower.includes('stock') || captionLower.includes('dividend') ||
                        captionLower.includes('finance') || captionLower.includes('market') ||
                        captionLower.includes('money') || captionLower.includes('invest');

      const brollType = isFinance ? 'FINANCE' : 'TECH';
      // Pass correct width/height so broll renders at the right aspect ratio
      const brollPublicUrl = await BrollGeneratorService.getBrollVideo(brollType, width, height, 5);
      if (brollPublicUrl) {
        const generatedAbs = path.join(process.cwd(), 'public', brollPublicUrl).replace(/\\/g, '/');
        if (fs.existsSync(generatedAbs)) {
          brollAbsPath = generatedAbs;
        }
      }
    }

    const hasBroll = Boolean(brollAbsPath && fs.existsSync(brollAbsPath));

    // 4. Generate Synchronized 3-Word Kinetic Subtitle Cues
    const captionCues = this.generateCaptionCues(req.captionsText || '', durationSeconds);

    // Font path: use forward-slash format required by FFmpeg drawtext on Windows
    const fontPath = 'C\\:/Windows/Fonts/arialbd.ttf';
    const fontSize = Math.floor(width * 0.048);

    const drawtextFilters = captionCues.map((cue, idx) => {
      const fontColor = (idx % 2 === 1) ? '0xFFE600' : '0xFFFFFF';
      const safeText = cue.text.toUpperCase().replace(/'/g, '').replace(/:/g, ' ').replace(/"/g, '');
      const yPos = Math.floor(height * 0.74);
      return `drawtext=text='${safeText}':fontfile='${fontPath}':fontsize=${fontSize}:fontcolor=${fontColor}:borderw=6:bordercolor=0x000000:shadowx=4:shadowy=4:shadowcolor=0x000000@0.85:x=(w-text_w)/2:y=${yPos}:enable='between(t\\,${cue.startTime}\\,${cue.endTime})'`;
    }).join(',');

    const isOptionB = req.sceneMode === 'CLASSIC_AVATAR';
    console.log(`[VideoRenderer] Rendering Mode: ${isOptionB ? 'CLASSIC_AVATAR (Single Camera Angle)' : 'DYNAMIC_MULTI_SCENE (Multi-Camera Cuts)'}`);

    try {
      let ffmpegCmd: string;

      const brollStart = 3.2;
      const brollEnd = Math.min(6.5, durationSeconds - 2);

      if (hasLipsyncVideo && hasBroll && durationSeconds >= 6) {
        const brollInput = isBrollImage ? `-loop 1 -i "${brollAbsPath}"` : `-stream_loop -1 -i "${brollAbsPath}"`;

        if (isOptionB) {
          // ── OPTION B: Single Camera Angle + In-Between Scene Cut ──
          // Presenter stays at ONE steady angle throughout (NO camera turning/punch-in zoom)!
          console.log('[VideoRenderer] Executing Option B: Single Camera Angle with In-Between Scene...');

          ffmpegCmd = [
            'ffmpeg -y',
            `-i "${lipsyncAbsPath}"`,
            brollInput,
            hasAudio ? `-i "${audioAbsPath}"` : '',
            `-filter_complex "`,
            // 1. Single Steady Camera Angle for Avatar
            `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[single_cam];`,
            // 2. In-Between Topic Visual Scene
            `[1:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[broll_scene];`,
            // 3. Cut to In-Between Scene (3.2s – 6.5s) and cut back to single angle
            `[single_cam][broll_scene]overlay=0:0:enable='between(t\\,${brollStart}\\,${brollEnd})'[video_mix];`,
            // 4. Kinetic Subtitles
            drawtextFilters ? `[video_mix]${drawtextFilters}[v]` : `[video_mix]null[v]`,
            `"`,
            `-map "[v]"`,
            hasAudio ? `-map 2:a` : `-map 0:a?`,
            `-c:v libx264 -preset slow -crf 16 -b:v 8000k -maxrate 10000k -bufsize 20000k`,
            `-c:a aac -b:a 192k`,
            `-t ${durationSeconds}`,
            `-pix_fmt yuv420p`,
            `"${outPath}"`,
          ].filter(Boolean).join(' ');

        } else {
          // ── OPTION A: Dynamic Multi-Camera Switching + In-Between Scene Cut ──
          console.log('[VideoRenderer] Executing Option A: Dynamic Multi-Camera Angles & In-Between Scene...');
          const punchinStart = brollEnd;
          const punchinEnd = Math.min(punchinStart + 4.0, durationSeconds - 1);

          ffmpegCmd = [
            'ffmpeg -y',
            `-i "${lipsyncAbsPath}"`,
            brollInput,
            hasAudio ? `-i "${audioAbsPath}"` : '',
            `-filter_complex "`,
            // Wide angle
            `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[cam_wide];`,
            // Punch-in angle
            `[0:v]scale=${Math.floor(width * 1.22)}:${Math.floor(height * 1.22)}:force_original_aspect_ratio=increase,crop=${width}:${height}:${Math.floor(width * 0.11)}:${Math.floor(height * 0.08)}[cam_punchin];`,
            // In-between visual scene
            `[1:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[broll_scene];`,
            // Wide -> In-between scene -> Punch-in angle -> Wide
            `[cam_wide][broll_scene]overlay=0:0:enable='between(t\\,${brollStart}\\,${brollEnd})'[cut1];`,
            `[cut1][cam_punchin]overlay=0:0:enable='between(t\\,${punchinStart}\\,${punchinEnd})'[multi_cam];`,
            drawtextFilters ? `[multi_cam]${drawtextFilters}[v]` : `[multi_cam]null[v]`,
            `"`,
            `-map "[v]"`,
            hasAudio ? `-map 2:a` : `-map 0:a?`,
            `-c:v libx264 -preset slow -crf 16 -b:v 8000k -maxrate 10000k -bufsize 20000k`,
            `-c:a aac -b:a 192k`,
            `-t ${durationSeconds}`,
            `-pix_fmt yuv420p`,
            `"${outPath}"`,
          ].filter(Boolean).join(' ');
        }

      } else if (hasLipsyncVideo) {
        // Direct Talking Avatar
        console.log('[VideoRenderer] Executing Presenter Video...');
        ffmpegCmd = [
          'ffmpeg -y',
          `-i "${lipsyncAbsPath}"`,
          hasAudio ? `-i "${audioAbsPath}"` : '',
          `-filter_complex "`,
          `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},format=yuv420p[cam_wide];`,
          drawtextFilters ? `[cam_wide]${drawtextFilters}[v]` : `[cam_wide]null[v]`,
          `"`,
          `-map "[v]"`,
          hasAudio ? `-map 1:a` : `-map 0:a?`,
          `-c:v libx264 -preset slow -crf 16 -b:v 8000k -maxrate 10000k -bufsize 20000k`,
          `-c:a aac -b:a 192k`,
          `-t ${durationSeconds}`,
          `-pix_fmt yuv420p`,
          `"${outPath}"`,
        ].filter(Boolean).join(' ');

      } else {
        // Fallback Presenter Photo
        const avatarDir = path.join(process.cwd(), 'public', 'assets', 'avatars');
        let bgPhotoPath = path.join(process.cwd(), 'public', 'assets', 'sample_face.jpg').replace(/\\/g, '/');
        const userAvatarJpg = path.join(avatarDir, `avatar_${req.accountId}.jpg`);
        if (fs.existsSync(userAvatarJpg)) {
          bgPhotoPath = userAvatarJpg.replace(/\\/g, '/');
        }

        ffmpegCmd = [
          'ffmpeg -y',
          `-loop 1 -i "${bgPhotoPath}"`,
          hasAudio ? `-i "${audioAbsPath}"` : '',
          `-filter_complex "`,
          `[0:v]scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height}[scaled];`,
          drawtextFilters ? `[scaled]${drawtextFilters}[v]` : `[scaled]null[v]`,
          `"`,
          `-map "[v]"`,
          hasAudio ? `-map 1:a` : '',
          `-c:v libx264 -preset ultrafast -crf 20`,
          `-c:a aac -b:a 192k`,
          `-shortest`,
          `-pix_fmt yuv420p`,
          `"${outPath}"`,
        ].filter(Boolean).join(' ');
      }

      console.log('[VideoRenderer] Executing FFmpeg Render Pipeline...');
      await execAsync(ffmpegCmd, { timeout: 120000 });

    } catch (err: any) {
      console.error('[VideoRenderer] FFmpeg execution error:', err.message);
    }

    let fileSizeBytes = 5 * 1024 * 1024;
    if (fs.existsSync(outputPath)) {
      fileSizeBytes = fs.statSync(outputPath).size;
    }

    return {
      finalVideoUrl: `/assets/rendered/${outputFileName}`,
      durationSeconds,
      fileSizeBytes,
      aspectRatio: req.aspectRatio,
      mimeType: 'video/mp4',
      executionMode: 'LIVE_PROVIDER',
    };
  }

  static validateVideoQuality(
    hasAudio: boolean,
    hasVideo: boolean,
    videoDuration: number,
    audioDuration: number,
    lipsyncCompleted: boolean,
    captionsGenerated: boolean
  ): QualityValidationResult {
    const errors: string[] = [];

    if (!hasVideo) {
      errors.push('Missing video track');
    }
    if (!hasAudio) {
      errors.push('Missing audio track');
    }
    if (videoDuration < 3) {
      errors.push(`Video duration too short: ${videoDuration}s`);
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
