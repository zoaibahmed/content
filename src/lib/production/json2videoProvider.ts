/**
 * JSON2Video Provider Service
 * FREE API — 600 seconds/month, no credit card
 * Docs: https://json2video.com/docs/
 *
 * Generates a real 9:16 short-form video with:
 * ✅ Full-screen presenter avatar background (covering 100% of video frame)
 * ✅ Azure Neural TTS voice (built-in, FREE via JSON2Video)
 * ✅ Kinetic caption text overlay in lower third
 * ✅ Branded hook + CTA scenes
 */

import path from 'path';
import fs from 'fs';

const JSON2VIDEO_API = 'https://api.json2video.com/v2';
const MAX_POLL_ATTEMPTS = 40;
const POLL_INTERVAL_MS = 5000;

// Default high quality professional presenter photo (Unsplash portrait)
const DEFAULT_PRESENTER_AVATAR = 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=1080&h=1920&q=80';

// Map Edge TTS voice IDs → Azure Neural voice names (JSON2Video uses Azure)
const VOICE_MAP: Record<string, string> = {
  'en-US-Neural2-F':  'en-US-JennyNeural',
  'en-US-Neural2-M':  'en-US-GuyNeural',
  'en-US-Journey-D':  'en-US-AriaNeural',
  'en-GB-Neural2-B':  'en-GB-RyanNeural',
  'en-US-Standard-A': 'en-US-GuyNeural',
};

export interface JSON2VideoRequest {
  scriptText: string;
  hookText: string;
  accountName: string;
  voiceId?: string;           // Maps to Azure neural voice
  avatarUrl?: string;         // Public https:// URL for avatar photo
  aspectRatio: '9:16' | '16:9' | '1:1';
  captionLines: string[];
  brandColor?: string;
}

export interface JSON2VideoResponse {
  success: boolean;
  videoUrl: string;
  localPath: string;
  project: string;
  durationSeconds: number;
  fileSizeBytes: number;
  provider: string;
}

function getResolution(ar: string): string {
  if (ar === '9:16') return 'instagram-story';
  if (ar === '16:9') return 'hd';
  return 'square-hd';
}

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

/** Check if avatarUrl is a usable public URL (not base64) */
function isPublicUrl(url?: string): boolean {
  return !!(url && (url.startsWith('http://') || url.startsWith('https://')));
}

export class JSON2VideoService {
  private static getApiKey(): string {
    return process.env.JSON2VIDEO_API_KEY || '';
  }

  static isAvailable(): boolean {
    const key = this.getApiKey();
    return !!(key && key.trim().length > 10);
  }

  static async createVideo(req: JSON2VideoRequest): Promise<JSON2VideoResponse> {
    const apiKey = this.getApiKey();
    if (!this.isAvailable()) {
      throw new Error('JSON2VIDEO_API_KEY is not configured in .env.local');
    }

    const resolution  = getResolution(req.aspectRatio);
    const brandColor  = req.brandColor || '#0f172a';
    const azureVoice  = VOICE_MAP[req.voiceId || ''] || 'en-US-JennyNeural';
    
    // Use user-provided public avatar URL, or fallback to full-screen professional presenter avatar
    const avatarSrc = isPublicUrl(req.avatarUrl) ? req.avatarUrl! : DEFAULT_PRESENTER_AVATAR;

    // Dimensions for overlay math
    const W = req.aspectRatio === '16:9' ? 1920 : 1080;
    const H = req.aspectRatio === '9:16' ? 1920 : 1080;

    // ── Build caption scenes from script ──
    // One scene per 12 words (~3-4 seconds of speech)
    const words = (req.scriptText || '').split(/\s+/).filter(Boolean);
    const WORDS_PER_SCENE = 12;
    const chunks: string[] = [];
    for (let i = 0; i < words.length; i += WORDS_PER_SCENE) {
      chunks.push(words.slice(i, i + WORDS_PER_SCENE).join(' '));
    }

    // Full-screen Avatar Presenter Background (covers entire frame 100%)
    const avatarBackgroundElement = {
      type: 'image',
      src: avatarSrc,
      resize: 'cover',
      width: '100%',
      height: '100%',
      x: 0,
      y: 0,
      'z-index': 1,
    };

    // Account name badge (top center floating pill)
    const nameBadge = {
      type: 'text',
      text: req.accountName,
      'font-size': Math.round(W * 0.030),
      'font-color': '#FFFFFF',
      'background-color': `${brandColor}EE`,
      'background-padding': 12,
      'border-radius': 20,
      'x-align': 'center',
      y: Math.round(H * 0.06),
      'z-index': 3,
    };

    // Kinetic subtitle caption box styling (lower third)
    const captionBase = {
      type: 'text',
      'font-size': Math.round(W * 0.046),
      'font-color': '#FFDD00',
      'background-color': '#000000DD',
      'background-padding': 20,
      'border-radius': 16,
      'x-align': 'center',
      style: 'Bold',
      width: '90%',
      'z-index': 4,
    };

    // ── Scene 0: Hook scene ──
    const hookScene = {
      comment: '🎬 Hook — Opening',
      duration: 4,
      elements: [
        // Voice: reads the hook text
        {
          type: 'voice',
          text: req.hookText || req.scriptText.substring(0, 100),
          voice: azureVoice,
          model: 'azure',
          'z-index': 0,
        },
        // Full screen presenter avatar background
        avatarBackgroundElement,
        // Account name pill
        nameBadge,
        // Hook caption in lower third
        {
          ...captionBase,
          text: req.hookText || req.scriptText.substring(0, 80),
          y: Math.round(H * 0.70),
        },
      ],
    };

    // ── Caption scenes (1 per 12-word chunk) ──
    const captionScenes = chunks.slice(0, 12).map((chunk, idx) => ({
      comment: `📝 Scene ${idx + 1} — Kinetic Caption`,
      duration: Math.max(3, Math.ceil(chunk.split(' ').length / 2.5)),
      elements: [
        // Voice reads this chunk of text
        {
          type: 'voice',
          text: chunk,
          voice: azureVoice,
          model: 'azure',
          'z-index': 0,
        },
        // Full screen presenter avatar background
        avatarBackgroundElement,
        // Account name badge
        nameBadge,
        // Subtitle caption text
        {
          ...captionBase,
          text: chunk,
          y: Math.round(H * 0.70),
        },
      ],
    }));

    // ── CTA scene ──
    const ctaScene = {
      comment: '📢 Call to Action',
      duration: 4,
      elements: [
        {
          type: 'voice',
          text: 'Save this video now and follow for daily actionable updates.',
          voice: azureVoice,
          model: 'azure',
          'z-index': 0,
        },
        avatarBackgroundElement,
        nameBadge,
        {
          ...captionBase,
          text: '💾 Save this • Follow for daily updates',
          'font-color': '#FFFFFF',
          y: Math.round(H * 0.70),
        },
      ],
    };

    const scenes = [hookScene, ...captionScenes, ctaScene];

    console.log(`[JSON2Video] Submitting Full-Screen Presenter Video: ${scenes.length} scenes, voice=${azureVoice}, avatarSrc=${avatarSrc}`);

    // ── Submit to API ──
    const submitRes = await fetch(`${JSON2VIDEO_API}/movies`, {
      method: 'POST',
      headers: {
        'x-api-key': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ resolution, quality: 'high', scenes }),
    });

    if (!submitRes.ok) {
      const errText = await submitRes.text();
      throw new Error(`JSON2Video submit failed: ${submitRes.status} — ${errText}`);
    }

    const submitData = await submitRes.json();
    const projectId: string = submitData.project;
    if (!projectId) throw new Error('JSON2Video returned no project ID');

    console.log(`[JSON2Video] Project queued: ${projectId}`);

    // ── Poll for completion ──
    let videoUrl = '';
    let durationSeconds = 0;

    for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
      await sleep(POLL_INTERVAL_MS);

      const statusRes = await fetch(`${JSON2VIDEO_API}/movies?project=${projectId}`, {
        headers: { 'x-api-key': apiKey },
      });
      if (!statusRes.ok) continue;

      const statusData = await statusRes.json();
      const movie = statusData.movie;
      console.log(`[JSON2Video] Poll ${i + 1}: status=${movie?.status}`);

      if (movie?.status === 'done' && movie?.url) {
        videoUrl = movie.url;
        durationSeconds = movie.duration || scenes.length * 3;
        console.log(`[JSON2Video] Done! Remaining quota: ${statusData.remaining_quota?.time}s`);
        break;
      }
      if (movie?.status === 'error') {
        throw new Error(`JSON2Video error: ${movie.message || 'unknown'}`);
      }
    }

    if (!videoUrl) throw new Error('JSON2Video timed out after 200 seconds');

    // ── Download to /public/assets/rendered/ ──
    const publicDir = path.join(process.cwd(), 'public', 'assets', 'rendered');
    fs.mkdirSync(publicDir, { recursive: true });

    const fileName = `json2video_${req.aspectRatio.replace(':', 'x')}_${Date.now()}.mp4`;
    const localFilePath = path.join(publicDir, fileName);

    try {
      const dlRes = await fetch(videoUrl);
      if (dlRes.ok) {
        const buf = Buffer.from(await dlRes.arrayBuffer());
        fs.writeFileSync(localFilePath, buf);
        console.log(`[JSON2Video] Saved ${buf.length} bytes → ${localFilePath}`);
      }
    } catch (dlErr: any) {
      console.warn('[JSON2Video] Download failed, using CDN URL directly:', dlErr.message);
    }

    const fileSizeBytes = fs.existsSync(localFilePath)
      ? fs.statSync(localFilePath).size
      : 0;

    return {
      success: true,
      videoUrl,
      localPath: `/assets/rendered/${fileName}`,
      project: projectId,
      durationSeconds,
      fileSizeBytes,
      provider: `JSON2Video Full-Screen Presenter + Azure Neural TTS (${azureVoice})`,
    };
  }
}
