import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { EvaluationService } from '@/lib/ai/evaluationService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { ideaId } = body;

    if (!ideaId) {
      return NextResponse.json({ error: 'ideaId is required' }, { status: 400 });
    }

    const idea = await db.idea.findFirst({
      where: { id: ideaId, userId: user.id },
      include: {
        account: {
          include: {
            brandProfile: true,
            automationSetting: true,
            contentStrategy: true,
            contentPillars: true,
          },
        },
      },
    });

    if (!idea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });

    const { idea: improvedIdea, evaluation } = await EvaluationService.evaluateAndImproveIdea(
      idea.account,
      {
        title: idea.title,
        description: idea.description,
        category: idea.category,
        targetAudience: idea.account.targetAudience,
        contentAngle: 'Educational',
        whyItCouldPerform: 'Audience demand',
        suggestedFormat: 'Talking Head',
        suggestedHookDirection: 'Problem warning hook',
        timeliness: 'High',
      },
      70,
      3
    );

    // Save evaluation record and update idea score
    const updatedIdea = await db.idea.update({
      where: { id: idea.id },
      data: {
        title: improvedIdea.title,
        description: improvedIdea.description,
        score: evaluation.overallScore,
        status: evaluation.overallScore >= 80 ? 'APPROVED' : 'SCORED',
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
        evaluations: { orderBy: { createdAt: 'desc' } },
        account: true,
      },
    });

    return NextResponse.json({ idea: updatedIdea, evaluation });
  } catch (error: any) {
    console.error('Error evaluating AI idea:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
