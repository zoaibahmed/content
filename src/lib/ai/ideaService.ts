import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext, GeneratedIdeaResult } from './types';
import { LearningEngine } from '../analytics/learningEngine';

export class IdeaService {
  static async generateIdeas(
    account: AccountAIContext,
    count: number = 5,
    optionalTopicFocus?: string
  ): Promise<GeneratedIdeaResult[]> {
    // Ingest learned rules from AI Performance Learning Engine
    let learnedRulesText = '';
    try {
      const learnedRules = await LearningEngine.getLearnedRulesForAccount(account.id);
      if (learnedRules.length > 0) {
        learnedRulesText = `\nAI Performance Learning Insights (Top Historical Performers):\n` +
          learnedRules.map((r) => `- [${r.insightType}]: ${r.recommendation} (${r.impactMultiplier}x boost)`).join('\n');
      }
    } catch (e) {
      // Fallback
    }

    const systemPrompt = `You are an elite Social Media Growth Director and Content Strategist.
Generate ${count} high-converting, viral-worthy content ideas for the specified social media account.
Strictly adhere to the account's niche, target audience, content tone, focus topics, and topics to avoid.${learnedRulesText}

Return a valid JSON object matching this schema:
{
  "ideas": [
    {
      "title": "string (viral headline)",
      "description": "string (concept breakdown)",
      "category": "string (e.g., Stock Analysis, AI Tools)",
      "targetAudience": "string",
      "contentAngle": "string",
      "whyItCouldPerform": "string",
      "suggestedFormat": "Talking Head" | "AI Avatar" | "Faceless" | "Motion Graphics",
      "suggestedHookDirection": "string",
      "timeliness": "High" | "Medium" | "Evergreen"
    }
  ]
}`;

    const userPrompt = `Account Name: "${account.name}"
Platform: ${account.platform}
Niche: ${account.niche}
Target Audience: ${account.targetAudience}
Content Tone: ${account.contentTone}
Focus Topics: ${account.focusTopics || 'All related topics'}
Topics to Avoid: ${account.avoidTopics || 'None'}
${optionalTopicFocus ? `Optional Specific Focus: "${optionalTopicFocus}"` : ''}

Generate ${count} distinct, creative content ideas designed for maximum watch-time, save rate, and comment engagement.`;

    const aiRes = await callAIProvider({
      tier: 'CHEAP',
      task: 'Generate Content Ideas with Performance Learning',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let ideas: GeneratedIdeaResult[] = [];
    try {
      const parsed = JSON.parse(aiRes.content);
      ideas = parsed.ideas || parsed;
    } catch (e) {
      ideas = [];
    }

    if (!Array.isArray(ideas) || ideas.length === 0) {
      ideas = [
        {
          title: `3 Massive Mistakes ${account.targetAudience} Make (And How to Fix Them Fast)`,
          description: `Step-by-step breakdown of common pitfalls in ${account.niche} with practical solutions.`,
          category: 'Educational Breakdown',
          targetAudience: account.targetAudience,
          contentAngle: 'Contrarian warning angle',
          whyItCouldPerform: 'Solves an active pain point and triggers high saves & shares.',
          suggestedFormat: 'Talking Head',
          suggestedHookDirection: 'Warning curiosity hook',
          timeliness: 'High / Evergreen',
        },
        {
          title: `The Secret Strategy Experts Don't Want You To Know About ${account.niche}`,
          description: `Uncovering the top strategy used by leading practitioners in ${account.niche}.`,
          category: 'Industry Secrets',
          targetAudience: account.targetAudience,
          contentAngle: 'Insider reveal angle',
          whyItCouldPerform: 'Triggers curiosity and high watch time retention.',
          suggestedFormat: 'Motion Graphics',
          suggestedHookDirection: 'Bold claim hook',
          timeliness: 'Current Trend',
        },
      ];
    }

    return ideas;
  }
}
