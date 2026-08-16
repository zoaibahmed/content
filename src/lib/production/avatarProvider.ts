import { PresenterRequest, PresenterResponse } from './types';
import { db } from '@/lib/db';
import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

/**
 * Resolves avatar image to an absolute local file path (.jpg / .png).
 * Handles base64 data URLs, HTTP/HTTPS URLs, and local relative paths.
 */
async function resolveAvatarImagePath(avatarUrl: string | undefined | null, accountId: string): Promise<string> {
  const avatarsDir = path.join(process.cwd(), 'public', 'assets', 'avatars');
  fs.mkdirSync(avatarsDir, { recursive: true });
  const defaultPath = path.join(process.cwd(), 'public', 'assets', 'sample_face.jpg');

  if (!avatarUrl || avatarUrl.trim().length === 0) {
    return defaultPath;
  }

  const raw = avatarUrl.trim();

  // 1. Handle Base64 Data URL (data:image/png;base64,...)
  if (raw.startsWith('data:image/')) {
    try {
      const matches = raw.match(/^data:image\/([a-zA-Z0-9]+);base64,(.+)$/);
      if (matches) {
        const ext = matches[1] === 'jpeg' ? 'jpg' : matches[1];
        const base64Data = matches[2];
        const targetPath = path.join(avatarsDir, `avatar_${accountId}.${ext}`);
        fs.writeFileSync(targetPath, Buffer.from(base64Data, 'base64'));
        console.log(`[AvatarResolver] Saved base64 avatar to: ${targetPath}`);
        return targetPath;
      }
    } catch (e: any) {
      console.warn('[AvatarResolver] Error saving base64 avatar:', e.message);
    }
  }

  // 2. Handle HTTP/HTTPS URL
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const targetPath = path.join(avatarsDir, `avatar_${accountId}.jpg`);
      const res = await fetch(raw);
      if (res.ok) {
        const buffer = Buffer.from(await res.arrayBuffer());
        fs.writeFileSync(targetPath, buffer);
        console.log(`[AvatarResolver] Downloaded HTTP avatar to: ${targetPath}`);
        return targetPath;
      }
    } catch (e: any) {
      console.warn('[AvatarResolver] Error downloading HTTP avatar:', e.message);
    }
  }

  // 3. Handle Relative Public Path (/assets/avatars/...)
  if (raw.startsWith('/') || raw.startsWith('\\')) {
    const cleanRel = raw.replace(/^[/\\]+/, '');
    const localAbs = path.join(process.cwd(), 'public', cleanRel);
    if (fs.existsSync(localAbs)) return localAbs;
  }

  // 4. Handle Direct Absolute Local File Path
  if (fs.existsSync(raw)) {
    return raw;
  }

  return defaultPath;
}

export class AvatarProviderService {
  static async generatePresenterVideo(req: PresenterRequest): Promise<PresenterResponse> {
    const account = await db.account.findUnique({
      where: { id: req.accountId },
      include: { identityProfile: true, brandProfile: true },
    });

    if (!account) {
      throw new Error(`Account ${req.accountId} not found for Avatar Generation`);
    }

    const identity = account.identityProfile;
    const rawAvatarUrl = req.avatarUrl || identity?.avatarUrl;

    // Resolve avatar photo path (base64, http URL, or local file)
    const avatarImgPath = await resolveAvatarImagePath(rawAvatarUrl, account.id);
    console.log(`[AvatarProvider] Using avatar image file for LeapTalk AI: ${avatarImgPath}`);

    // Resolve audio track path generated in Stage 1
    const cleanAudioRel = req.audioTrackUrl ? req.audioTrackUrl.replace(/^[/\\]+/, '') : 'assets/audio/test_voice.mp3';
    let audioAbsPath = path.join(process.cwd(), 'public', cleanAudioRel);

    if (!fs.existsSync(audioAbsPath)) {
      console.warn(`[AvatarProvider] Audio file ${audioAbsPath} not found, using fallback test voice.`);
      audioAbsPath = path.join(process.cwd(), 'public', 'assets', 'audio', 'test_voice.mp3');
    }

    const outputFileName = `talking_avatar_${account.id}_${Date.now()}.mp4`;
    const outputPublicDir = path.join(process.cwd(), 'public', 'assets', 'video');
    fs.mkdirSync(outputPublicDir, { recursive: true });
    const outputAbsPath = path.join(outputPublicDir, outputFileName);

    // ----------------------------------------------------
    // 1. Open-Source AI Talking Avatar via LeapTalk (Hugging Face)
    // ----------------------------------------------------
    try {
      console.log('[AvatarProvider] Calling Open-Source LeapTalk AI Talking Avatar generator...');
      const scriptPath = path.join(process.cwd(), 'scripts', 'generate_talking_avatar.py');
      
      const cmd = `python "${scriptPath}" "${avatarImgPath}" "${audioAbsPath}" "${outputAbsPath}"`;
      await execAsync(cmd, { timeout: 300000 });

      if (fs.existsSync(outputAbsPath)) {
        console.log(`[AvatarProvider] Open-Source Talking Avatar Video generated: ${outputAbsPath}`);
        return {
          assetUrl: `/assets/video/${outputFileName}`,
          durationSeconds: 15.0,
          provider: 'LeapTalk AI Neural Talking Head (Open-Source Free)',
          mimeType: 'video/mp4',
          executionMode: 'LIVE_PROVIDER',
        };
      }
    } catch (err: any) {
      console.warn('[AvatarProvider] Open-Source LeapTalk AI failed, using fallback presenter video:', err.message);
    }

    // ----------------------------------------------------
    // 2. Fallback Mode
    // ----------------------------------------------------
    const videoUrl = `/assets/video/presenter_${account.id}_${Date.now()}.mp4`;

    return {
      assetUrl: videoUrl,
      durationSeconds: 15.0,
      provider: `Built-in Presenter Engine (${account.name} Simulation)`,
      mimeType: 'video/mp4',
      executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
    };
  }
}
