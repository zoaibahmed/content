import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext, ScriptPayload } from './types';

export class ScriptImprovementService {
  static async improveScript(
    account: AccountAIContext,
    currentScript: ScriptPayload,
    instruction: string
  ): Promise<ScriptPayload> {
    const systemPrompt = `You are an Expert Video Script Editor.
Your job is to revise and improve a spoken video script according to the user's specific feedback instruction.
Maintain spoken fluency and exact structure (Hook, Intro, Main Value, Examples, CTA).

Return a valid JSON object matching this schema:
{
  "title": "string",
  "hookText": "string",
  "introText": "string",
  "mainValueText": "string",
  "examplesText": "string",
  "ctaText": "string",
  "fullText": "string",
  "formatRecommendation": "string",
  "formatReason": "string",
  "wordCount": number
}`;

    const userPrompt = `Account Target: "${account.name}" (${account.niche})
Current Script:
${currentScript.fullText}

Improvement Feedback Instruction:
"${instruction}"

Rewrite the script incorporating this instruction while keeping the video length appropriate for ${currentScript.targetDuration}.`;

    const aiRes = await callAIProvider({
      tier: 'STRONG',
      task: 'Revise & Improve Script',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let improvedPayload: ScriptPayload;
    try {
      const parsed = JSON.parse(aiRes.content);
      const combinedFull =
        parsed.fullText ||
        `${parsed.hookText}\n\n${parsed.introText}\n\n${parsed.mainValueText}\n\n${parsed.examplesText}\n\n${parsed.ctaText}`;
      const actualWords = combinedFull.split(/\s+/).filter(Boolean).length;

      improvedPayload = {
        title: parsed.title || currentScript.title,
        hookText: parsed.hookText || currentScript.hookText,
        introText: parsed.introText || currentScript.introText,
        mainValueText: parsed.mainValueText || currentScript.mainValueText,
        examplesText: parsed.examplesText || currentScript.examplesText,
        ctaText: parsed.ctaText || currentScript.ctaText,
        fullText: combinedFull,
        formatRecommendation: parsed.formatRecommendation || currentScript.formatRecommendation,
        formatReason: parsed.formatReason || currentScript.formatReason,
        targetDuration: currentScript.targetDuration,
        wordCount: actualWords,
      };
    } catch (e) {
      improvedPayload = {
        ...currentScript,
        fullText: `[Improved Version: ${instruction}]\n\n${currentScript.fullText}`,
      };
    }

    return improvedPayload;
  }
}
