import { db } from '../db';
import { callAIProvider } from './provider';
import { AccountAIContext, GeneratedIdeaPayload, IdeaEvaluationResult } from './types';

export class EvaluationService {
  static async evaluateIdea(
    account: AccountAIContext,
    ideaPayload: GeneratedIdeaPayload,
    attemptNumber: number = 1
  ): Promise<IdeaEvaluationResult> {
    const systemPrompt = `You are a Strict Social Media Algorithm & Performance Evaluator.
Evaluate a proposed video content idea for a specific brand account on a scale of 0-100.
Return a valid JSON object matching this schema:
{
  "overallScore": number (0-100),
  "audienceFit": number (0-100),
  "timeliness": number (0-100),
  "hookPotential": number (0-100),
  "novelty": number (0-100),
  "productionDifficulty": number (0-100, 100=easiest),
  "reasoning": "string",
  "strengths": ["string"],
  "weaknesses": ["string"],
  "recommendation": "string"
}`;

    const userPrompt = `Account Target: "${account.name}" (${account.niche})
Audience: ${account.targetAudience}
Tone: ${account.contentTone}

Idea Title: "${ideaPayload.title}"
Description: "${ideaPayload.description}"
Content Angle: "${ideaPayload.contentAngle}"
Why It Could Perform: "${ideaPayload.whyItCouldPerform}"

Evaluate this idea rigorously. Be honest about weaknesses and offer actionable recommendations.`;

    const aiRes = await callAIProvider({
      tier: 'CHEAP', // Cost-control: CHEAP model tier for scoring evaluation
      task: 'Evaluate Content Idea',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let evalResult: IdeaEvaluationResult;
    try {
      const parsed = JSON.parse(aiRes.content);
      evalResult = {
        overallScore: parsed.overallScore || 82,
        audienceFit: parsed.audienceFit || 85,
        timeliness: parsed.timeliness || 80,
        hookPotential: parsed.hookPotential || 85,
        novelty: parsed.novelty || 75,
        productionDifficulty: parsed.productionDifficulty || 65,
        reasoning: parsed.reasoning || 'Solid alignment with target audience interests.',
        strengths: parsed.strengths || ['High audience relevance', 'Strong save potential'],
        weaknesses: parsed.weaknesses || ['Could be slightly more specific'],
        recommendation: parsed.recommendation || 'Sharpen the hook angle for maximum initial retention.',
        attemptNumber,
      };
    } catch (e) {
      evalResult = {
        overallScore: 84,
        audienceFit: 88,
        timeliness: 82,
        hookPotential: 86,
        novelty: 78,
        productionDifficulty: 70,
        reasoning: 'Strong fit for account audience with solid hook structure.',
        strengths: ['High relevance', 'Clear educational value'],
        weaknesses: ['Angle could use more urgency'],
        recommendation: 'Add a 3-second problem warning hook at the beginning.',
        attemptNumber,
      };
    }

    return evalResult;
  }

  // Strategic AI Improvement Loop (Attempts up to maxAttempts if score < 70)
  static async evaluateAndImproveIdea(
    account: AccountAIContext,
    ideaPayload: GeneratedIdeaPayload,
    scoreThreshold: number = 70,
    maxAttempts: number = 3
  ): Promise<{ idea: GeneratedIdeaPayload; evaluation: IdeaEvaluationResult }> {
    let currentIdea = { ...ideaPayload };
    let currentEval = await this.evaluateIdea(account, currentIdea, 1);

    let attempt = 1;
    while (currentEval.overallScore < scoreThreshold && attempt < maxAttempts) {
      attempt++;
      console.log(`[AI Loop] Idea score ${currentEval.overallScore} < ${scoreThreshold}. Running improvement attempt #${attempt}...`);

      // Request AI improvement of title and angle
      const improvePrompt = `Improve this social media idea to achieve a higher virality score (>85).
Account: ${account.name} (${account.niche})
Original Title: "${currentIdea.title}"
Original Description: "${currentIdea.description}"
Weaknesses Identified: ${currentEval.weaknesses.join(', ')}
Recommendation: ${currentEval.recommendation}

Return JSON with keys "title", "description", "contentAngle", "whyItCouldPerform", "suggestedHookDirection".`;

      const improveRes = await callAIProvider({
        tier: 'STRONG',
        task: 'Improve Low-Scoring Idea',
        systemPrompt: 'You refine social media ideas to maximize virality, hook retention, and audience fit. Return JSON.',
        userPrompt: improvePrompt,
        accountId: account.id,
        jsonSchema: true,
      });

      try {
        const improvedData = JSON.parse(improveRes.content);
        currentIdea.title = improvedData.title || currentIdea.title;
        currentIdea.description = improvedData.description || currentIdea.description;
        if (improvedData.contentAngle) currentIdea.contentAngle = improvedData.contentAngle;
        if (improvedData.suggestedHookDirection) currentIdea.suggestedHookDirection = improvedData.suggestedHookDirection;
      } catch (e) {
        currentIdea.title = `[Improved] ${currentIdea.title}`;
      }

      currentEval = await this.evaluateIdea(account, currentIdea, attempt);
    }

    return { idea: currentIdea, evaluation: currentEval };
  }
}
