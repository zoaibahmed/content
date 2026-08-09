import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext } from './types';

export class StrategyService {
  static async getOrCreateStrategy(account: AccountAIContext) {
    let strategy = await db.contentStrategy.findUnique({
      where: { accountId: account.id },
    });

    let pillars = await db.contentPillar.findMany({
      where: { accountId: account.id },
    });

    if (!strategy) {
      strategy = await db.contentStrategy.create({
        data: {
          accountId: account.id,
          focusTopics: `${account.niche} Education, Trend Breakdown, Actionable Case Studies`,
          avoidTopics: 'Unverified rumors, high risk fluff, aggressive clickbait',
          audiencePainPoints: `Common mistakes faced by ${account.targetAudience} in ${account.niche}`,
          ctaStrategy: account.automationSetting?.ctaStyle || 'Save this reel & follow for daily breakdowns',
          recommendedFrequency: account.postingFrequency || 'Daily',
        },
      });
    }

    if (pillars.length === 0) {
      const defaultPillars = [
        { name: `${account.niche} Fundamentals`, description: `Core concepts and foundational principles for ${account.targetAudience}.` },
        { name: 'Common Mistakes & Fixes', description: `Identifying key mistakes and actionable step-by-step solutions.` },
        { name: 'Market News & Trends', description: `Timely breakdowns of latest news and trend updates.` },
        { name: 'Case Studies & Proof', description: `Real-world examples, results, and walkthroughs.` },
      ];

      for (const p of defaultPillars) {
        const created = await db.contentPillar.create({
          data: {
            accountId: account.id,
            name: p.name,
            description: p.description,
          },
        });
        pillars.push(created);
      }
    }

    return { strategy, pillars };
  }

  static async generateAIStrategyRecommendations(account: AccountAIContext) {
    const systemPrompt = `You are a Chief Content Officer and Social Media Strategist.
Generate content strategy recommendations and 4 distinct content pillars for a brand account.
Return a valid JSON object matching this schema:
{
  "focusTopics": "string",
  "avoidTopics": "string",
  "audiencePainPoints": "string",
  "ctaStrategy": "string",
  "pillars": [
    { "name": "string", "description": "string" }
  ]
}`;

    const userPrompt = `Account Name: "${account.name}"
Platform: ${account.platform}
Niche: ${account.niche}
Target Audience: ${account.targetAudience}
Content Style: ${account.contentStyle}

Generate strategic focus topics, topics to avoid, pain points, and 4 content pillars tailored to maximize audience retention and virality.`;

    const aiRes = await callAIProvider({
      tier: 'STRONG',
      task: 'Generate Content Strategy & Pillars',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    try {
      return JSON.parse(aiRes.content);
    } catch (e) {
      return {
        focusTopics: `${account.niche} Masterclass, High-Yield Strategy, Step-by-Step Walkthroughs`,
        avoidTopics: 'Generic surface-level advice, unverified speculation',
        audiencePainPoints: `Lack of clear execution blueprint for ${account.targetAudience}`,
        ctaStrategy: 'Save video & check link in bio for full resources',
        pillars: [
          { name: `${account.niche} Masterclass`, description: `In-depth educational breakdowns for ${account.targetAudience}.` },
          { name: 'Pitfalls & Warning Flags', description: `Common errors and preventative measures.` },
          { name: 'Industry Trends & Analysis', description: `Timely updates and structural breakdowns.` },
          { name: 'Execution Blueprints', description: `Actionable frameworks for quick implementation.` },
        ],
      };
    }
  }
}
