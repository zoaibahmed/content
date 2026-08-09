export interface ProviderCredentialStatus {
  provider: string;
  category: 'LLM' | 'TTS' | 'AVATAR' | 'LIPSYNC' | 'SOCIAL_PUBLISHING';
  envKeyName: string;
  status: 'CONNECTED' | 'PENDING_KEY' | 'INVALID_KEY';
  details: string;
  executionMode: 'LIVE_PROVIDER' | 'INTELLIGENT_SIMULATION_FALLBACK';
}

export class CredentialValidatorService {
  static async validateAllCredentials(): Promise<ProviderCredentialStatus[]> {
    const results: ProviderCredentialStatus[] = [];

    // 1. OpenAI LLM & TTS
    const openaiKey = process.env.OPENAI_API_KEY;
    if (openaiKey && openaiKey.startsWith('sk-')) {
      results.push({
        provider: 'OpenAI GPT-4o & TTS-1',
        category: 'LLM',
        envKeyName: 'OPENAI_API_KEY',
        status: 'CONNECTED',
        details: 'Live API key detected. Model tiering active (gpt-4o-mini & gpt-4o).',
        executionMode: 'LIVE_PROVIDER',
      });
    } else {
      results.push({
        provider: 'OpenAI / LLM Service',
        category: 'LLM',
        envKeyName: 'OPENAI_API_KEY',
        status: 'PENDING_KEY',
        details: 'API Key not provided. Running on Intelligent Built-in Reasoning Engine.',
        executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
      });
    }

    // 2. Hugging Face Open Source AI Models
    const hfToken = process.env.HF_TOKEN;
    if (hfToken && hfToken.startsWith('hf_')) {
      results.push({
        provider: 'Hugging Face Inference API',
        category: 'LLM',
        envKeyName: 'HF_TOKEN',
        status: 'CONNECTED',
        details: 'Live Hugging Face token detected. Open-source LLM & TTS active.',
        executionMode: 'LIVE_PROVIDER',
      });
    } else {
      results.push({
        provider: 'Hugging Face Inference API',
        category: 'LLM',
        envKeyName: 'HF_TOKEN',
        status: 'PENDING_KEY',
        details: 'HF_TOKEN not configured.',
        executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
      });
    }

    // 3. ElevenLabs TTS
    const elevenlabsKey = process.env.ELEVENLABS_API_KEY;
    if (elevenlabsKey && elevenlabsKey.trim().length > 0) {
      results.push({
        provider: 'ElevenLabs Voice AI',
        category: 'TTS',
        envKeyName: 'ELEVENLABS_API_KEY',
        status: 'CONNECTED',
        details: 'ElevenLabs API Key configured. Real voice synthesis active.',
        executionMode: 'LIVE_PROVIDER',
      });
    } else {
      results.push({
        provider: 'ElevenLabs / TTS Voice AI',
        category: 'TTS',
        envKeyName: 'ELEVENLABS_API_KEY',
        status: 'PENDING_KEY',
        details: 'ElevenLabs API Key not in .env. Running on Synthesized Audio Engine.',
        executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
      });
    }

    // 4. HeyGen Avatar
    const heygenKey = process.env.HEYGEN_API_KEY;
    if (heygenKey && heygenKey.trim().length > 0) {
      results.push({
        provider: 'HeyGen Avatar Presenter',
        category: 'AVATAR',
        envKeyName: 'HEYGEN_API_KEY',
        status: 'CONNECTED',
        details: 'HeyGen API Key configured. Real avatar video rendering active.',
        executionMode: 'LIVE_PROVIDER',
      });
    } else {
      results.push({
        provider: 'HeyGen / D-ID Presenter',
        category: 'AVATAR',
        envKeyName: 'HEYGEN_API_KEY',
        status: 'PENDING_KEY',
        details: 'HeyGen Key not in .env. Running on Presenter Video Simulation Engine.',
        executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
      });
    }

    // 5. SyncLabs LipSync
    const lipsyncKey = process.env.LIPSYNC_API_KEY || process.env.SYNCLABS_API_KEY;
    if (lipsyncKey && lipsyncKey.trim().length > 0) {
      results.push({
        provider: 'SyncLabs / LivePortrait',
        category: 'LIPSYNC',
        envKeyName: 'LIPSYNC_API_KEY',
        status: 'CONNECTED',
        details: 'LipSync API Key configured. Real video/audio sync active.',
        executionMode: 'LIVE_PROVIDER',
      });
    } else {
      results.push({
        provider: 'SyncLabs / LipSync Engine',
        category: 'LIPSYNC',
        envKeyName: 'LIPSYNC_API_KEY',
        status: 'PENDING_KEY',
        details: 'LipSync Key not in .env. Running on Built-in LipSync Engine.',
        executionMode: 'INTELLIGENT_SIMULATION_FALLBACK',
      });
    }

    // 6. Instagram Graph API
    const igToken = process.env.INSTAGRAM_ACCESS_TOKEN;
    results.push({
      provider: 'Instagram Graph API',
      category: 'SOCIAL_PUBLISHING',
      envKeyName: 'INSTAGRAM_ACCESS_TOKEN',
      status: igToken && igToken.trim().length > 0 ? 'CONNECTED' : 'PENDING_KEY',
      details: igToken ? 'Live Instagram publishing active.' : 'Token absent. Simulation Publishing active.',
      executionMode: igToken ? 'LIVE_PROVIDER' : 'INTELLIGENT_SIMULATION_FALLBACK',
    });

    // 7. YouTube Data API
    const ytKey = process.env.YOUTUBE_API_KEY;
    results.push({
      provider: 'YouTube Data API v3',
      category: 'SOCIAL_PUBLISHING',
      envKeyName: 'YOUTUBE_API_KEY',
      status: ytKey && ytKey.trim().length > 0 ? 'CONNECTED' : 'PENDING_KEY',
      details: ytKey ? 'Live YouTube Shorts publishing active.' : 'Key absent. Simulation Publishing active.',
      executionMode: ytKey ? 'LIVE_PROVIDER' : 'INTELLIGENT_SIMULATION_FALLBACK',
    });

    return results;
  }
}
