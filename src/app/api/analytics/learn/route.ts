import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { LearningEngine } from '@/lib/analytics/learningEngine';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { accountId } = body;

    if (!accountId) {
      return NextResponse.json({ error: 'accountId is required' }, { status: 400 });
    }

    const insights = await LearningEngine.analyzeAccountPerformance(accountId);

    return NextResponse.json({
      insights,
      message: `Analyzed account historical performance. Generated ${insights.length} optimization rules for feedback loop.`,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');

    const where: any = {};
    if (accountId) where.accountId = accountId;

    const insights = await db.performanceInsight.findMany({
      where,
      orderBy: { confidenceScore: 'desc' },
      include: { account: true },
    });

    return NextResponse.json({ insights });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
