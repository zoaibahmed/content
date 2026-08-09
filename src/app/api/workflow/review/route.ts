import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ReviewWorkflowService } from '@/lib/workflow/reviewWorkflow';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const contentProjectId = searchParams.get('contentProjectId');

    const where: any = {};
    if (contentProjectId) where.contentProjectId = contentProjectId;

    const gates = await db.contentReviewGate.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: { contentProject: true, account: true },
    });

    return NextResponse.json({ reviewGates: gates });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, stage, decision, comments } = body;

    if (!contentProjectId || !stage || !decision) {
      return NextResponse.json({ error: 'contentProjectId, stage, and decision are required' }, { status: 400 });
    }

    const gate = await ReviewWorkflowService.submitReviewDecision(
      contentProjectId,
      stage,
      decision,
      comments
    );

    return NextResponse.json({ gate, message: `Review decision submitted for stage ${stage}` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
