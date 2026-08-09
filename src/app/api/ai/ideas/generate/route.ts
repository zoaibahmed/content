import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ResearchService } from '@/lib/ai/researchService';
import { IdeaService } from '@/lib/ai/ideaService';
import { EvaluationService } from '@/lib/ai/evaluationService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { accountId, count = 5, optionalTopic } = body;

    if (!accountId) {
      return NextResponse.json({ error: 'accountId is required' }, { status: 400 });
    }

    const account = await db.account.findFirst({
      where: { id: accountId, userId: user.id },
      include: {
        brandProfile: true,
        automationSetting: true,
        contentStrategy: true,
        contentPillars: true,
      },
    });

    if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

    // Step 1: Run Research
    const researchData = await ResearchService.discoverResearch(account, optionalTopic);

    // Step 2: Generate Ideas with Performance Learning feedback
    const rawIdeas = await IdeaService.generateIdeas(account, Number(count), optionalTopic);

    // Step 3 & 4: Evaluate Ideas + AI Improvement Loop (attempts up to 3 times if score < 70)
    const evaluatedResults = [];

    for (const rawIdea of rawIdeas) {
      const { idea, evaluation } = await EvaluationService.evaluateAndImproveIdea(account, rawIdea, 70, 3);

      // Save idea and evaluation to database
      const createdIdea = await db.idea.create({
        data: {
          userId: user.id,
          accountId: account.id,
          title: idea.title,
          description: idea.description,
          category: idea.category || 'AI Generated',
          status: evaluation.overallScore >= 80 ? 'APPROVED' : 'SCORED',
          score: evaluation.overallScore,
          evaluations: {
            create: {
              overallScore: evaluation.overallScore,
              audienceFit: evaluation.audienceFit,
              timeliness: evaluation.timeliness,
              hookPotential: evaluation.hookPotential,
              novelty: evaluation.novelty,
              productionDifficulty: evaluation.productionDifficulty,
              reasoning: evaluation.reasoning,
              strengths: JSON.stringify(evaluation.strengths),
              weaknesses: JSON.stringify(evaluation.weaknesses),
              recommendation: evaluation.recommendation,
              attemptNumber: evaluation.attemptNumber,
            },
          },
        },
        include: {
          evaluations: true,
          account: {
            select: { id: true, name: true, platform: true, username: true },
          },
        },
      });

      // If approved, create linked ContentProject entry in pipeline
      if (createdIdea.status === 'APPROVED') {
        await db.contentProject.create({
          data: {
            userId: user.id,
            accountId: account.id,
            ideaId: createdIdea.id,
            title: createdIdea.title,
            contentType: idea.suggestedFormat || 'Talking Head',
            status: 'IDEA',
          },
        });
      }

      evaluatedResults.push(createdIdea);
    }

    return NextResponse.json({
      ideas: evaluatedResults,
      count: evaluatedResults.length,
      researchSummary: researchData,
    });
  } catch (error: any) {
    console.error('Error generating AI ideas:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
