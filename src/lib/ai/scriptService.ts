import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext, ScriptPayload } from './types';

export class ScriptService {
  static getTargetWordCount(targetDuration: string): number {
    switch (targetDuration) {
      case '15 sec':
        return 40;
      case '30 sec':
        return 75;
      case '45 sec':
        return 115;
      case '60 sec':
      default:
        return 150;
      case '90 sec':
        return 225;
    }
  }

  static async generateScript(
    account: AccountAIContext,
    ideaTitle: string,
    ideaDescription: string,
    selectedHook: string,
    targetDuration: string = '60 sec'
  ): Promise<ScriptPayload> {
    const targetWords = this.getTargetWordCount(targetDuration);

    const systemPrompt = `You are an Award-Winning Short-Form Video Producer and Scriptwriter.
Write a spoken video script for a video targeted at ${targetDuration} (~${targetWords} words total).
Ensure the script sounds completely natural when spoken out loud by a human presenter.
Avoid robotic AI jargon, unnecessary headings inside spoken lines, or repetitive filler.

Return a valid JSON object matching this schema:
{
  "title": "string",
  "hookText": "string (The opening hook line)",
  "introText": "string (Brief 1-sentence intro/transition)",
  "mainValueText": "string (The core insights / breakdown points)",
  "examplesText": "string (Practical example or visual proof point)",
  "ctaText": "string (Clear Call to Action line)",
  "fullText": "string (Complete continuous spoken script combined)",
  "formatRecommendation": "Talking Head" | "AI Avatar" | "Faceless" | "Motion Graphics" | "Educational" | "Hybrid",
  "formatReason": "string (1-2 sentences explaining why this format suits the video)",
  "wordCount": number
}`;

    const userPrompt = `Brand Account: "${account.name}"
Platform: ${account.platform}
Niche: ${account.niche}
Target Audience: ${account.targetAudience}
Tone: ${account.contentTone}
CTA Style: ${account.automationSetting?.ctaStyle || 'Follow for daily tips'}

Idea Title: "${ideaTitle}"
Idea Concept: "${ideaDescription}"
Selected Hook Line to Use: "${selectedHook}"
Target Video Duration: ${targetDuration} (Target Word Count: ~${targetWords} words)

Write a tight, high-converting spoken script starting with the selected hook line.`;

    const aiRes = await callAIProvider({
      tier: 'STRONG', // Use STRONG model tier for high-converting spoken script generation
      task: 'Generate Spoken Video Script',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let scriptPayload: ScriptPayload;
    try {
      const parsed = JSON.parse(aiRes.content);
      const combinedFull =
        parsed.fullText ||
        `${parsed.hookText}\n\n${parsed.introText}\n\n${parsed.mainValueText}\n\n${parsed.examplesText}\n\n${parsed.ctaText}`;
      const actualWords = combinedFull.split(/\s+/).filter(Boolean).length;

      scriptPayload = {
        title: parsed.title || ideaTitle,
        hookText: parsed.hookText || selectedHook,
        introText: parsed.introText || `Welcome back. Today we're breaking down ${ideaTitle}.`,
        mainValueText:
          parsed.mainValueText ||
          `Here is what most people miss: First, focus on the fundamental principles. Second, eliminate key friction points. Third, measure your results daily.`,
        examplesText:
          parsed.examplesText ||
          `For example, applying this simple change can boost your outcome by up to 30%.`,
        ctaText:
          parsed.ctaText ||
          (account.automationSetting?.ctaStyle || `Save this video and follow ${account.username} for daily insights.`),
        fullText: combinedFull,
        formatRecommendation: parsed.formatRecommendation || 'Talking Head',
        formatReason:
          parsed.formatReason ||
          'Talking Head creates immediate personal authority and trust for this topic.',
        targetDuration,
        wordCount: actualWords || targetWords,
      };
    } catch (e) {
      const defaultHook = selectedHook || `Stop making this huge mistake in ${account.niche}.`;
      const defaultIntro = `If you want to succeed as a ${account.targetAudience}, here is what you need to know.`;
      const defaultValue = `First, understand the core metrics that actually matter. Second, build a consistent daily routine. Third, protect your momentum at all costs.`;
      const defaultExamples = `In fact, creators who apply this framework see noticeable growth within 30 days.`;
      const defaultCta = `Save this video right now and follow ${account.username} for more daily breakdowns.`;

      const fullText = `${defaultHook}\n\n${defaultIntro}\n\n${defaultValue}\n\n${defaultExamples}\n\n${defaultCta}`;

      scriptPayload = {
        title: ideaTitle,
        hookText: defaultHook,
        introText: defaultIntro,
        mainValueText: defaultValue,
        examplesText: defaultExamples,
        ctaText: defaultCta,
        fullText,
        formatRecommendation: 'Talking Head',
        formatReason: 'High personal authority delivery builds viewer trust and brand recall.',
        targetDuration,
        wordCount: fullText.split(/\s+/).length,
      };
    }

    return scriptPayload;
  }
}
