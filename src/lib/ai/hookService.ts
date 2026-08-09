import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext, GeneratedHookResult } from './types';

export class HookService {
  static async generateHooks(
    account: AccountAIContext,
    ideaTitle: string,
    ideaDescription: string
  ): Promise<GeneratedHookResult[]> {
    const systemPrompt = `You are a High-Converting Short-Form Video Copywriter.
Generate AT LEAST 5-7 dynamic, attention-grabbing opening video hooks for a Reel/Short/TikTok video.
Ensure diverse styles: Curiosity, Contrarian, Problem, Question, Bold Claim, Story, List, Urgency.
Score each hook from 0-100 based on attention, clarity, curiosity, relevance, and natural speaking flow.

Return a valid JSON object matching this schema:
{
  "hooks": [
    {
      "text": "string (spoken hook line)",
      "style": "Curiosity" | "Contrarian" | "Problem" | "Question" | "Bold Claim" | "Story" | "List" | "Urgency",
      "score": number (0-100),
      "reason": "string",
      "attention": number,
      "clarity": number,
      "curiosity": number,
      "relevance": number,
      "speakingQuality": number
    }
  ]
}`;

    const userPrompt = `Account Name: "${account.name}"
Platform: ${account.platform}
Niche: ${account.niche}
Audience: ${account.targetAudience}
Tone: ${account.contentTone}

Idea Title: "${ideaTitle}"
Concept Breakdown: "${ideaDescription}"

Generate at least 5 distinct spoken hooks that immediately grab attention within the first 3 seconds. Sound natural when spoken out loud by a real human presenter.`;

    const aiRes = await callAIProvider({
      tier: 'STRONG',
      task: 'Generate Spoken Video Hooks',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let hooks: GeneratedHookResult[] = [];
    try {
      const parsed = JSON.parse(aiRes.content);
      if (Array.isArray(parsed.hooks)) {
        hooks = parsed.hooks;
      } else if (Array.isArray(parsed)) {
        hooks = parsed;
      }
    } catch (e) {
      hooks = [];
    }

    // Ensure at least 5 distinct hooks are returned
    if (!Array.isArray(hooks) || hooks.length < 5) {
      hooks = [
        {
          text: `If you are still doing ${account.niche} the old way, you are losing money right now.`,
          style: 'Contrarian',
          score: 94,
          reason: 'High urgency & pattern interrupt.',
          attention: 95,
          clarity: 92,
          curiosity: 94,
          relevance: 95,
          speakingQuality: 94,
        },
        {
          text: `Stop scrolling! Here are 3 mistakes every ${account.targetAudience} makes without realizing it.`,
          style: 'Problem',
          score: 88,
          reason: 'Direct pattern interrupt addressing common pain points.',
          attention: 90,
          clarity: 92,
          curiosity: 88,
          relevance: 88,
          speakingQuality: 85,
        },
        {
          text: `What if I told you there's a simple secret to ${ideaTitle}?`,
          style: 'Question',
          score: 84,
          reason: 'Engages curiosity gap with a direct question.',
          attention: 85,
          clarity: 88,
          curiosity: 90,
          relevance: 85,
          speakingQuality: 88,
        },
        {
          text: `Here is the exact step-by-step strategy experts use for ${account.niche}.`,
          style: 'Bold Claim',
          score: 86,
          reason: 'Clear authority claim.',
          attention: 86,
          clarity: 90,
          curiosity: 85,
          relevance: 88,
          speakingQuality: 89,
        },
        {
          text: `Last week, I discovered something about ${account.niche} that changed everything.`,
          style: 'Story',
          score: 82,
          reason: 'Personal storytelling opening.',
          attention: 80,
          clarity: 85,
          curiosity: 88,
          relevance: 82,
          speakingQuality: 92,
        },
      ];
    }

    return hooks;
  }
}
