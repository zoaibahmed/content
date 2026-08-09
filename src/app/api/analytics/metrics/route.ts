import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AnalyticsService } from '@/lib/analytics/analyticsService';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');

    const where: any = {};
    if (accountId) where.accountId = accountId;

    const postAnalytics = await db.contentAnalytics.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { contentProject: true, account: true },
      take: 50,
    });

    const accountSummaries = await db.accountAnalytics.findMany({
      include: { account: true },
    });

    return NextResponse.json({
      postAnalytics,
      accountSummaries,
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, views, likes, comments, shares, saves, reach, ctr, watchTimeSeconds, followersGained } = body;

    if (!contentProjectId) {
      return NextResponse.json({ error: 'contentProjectId is required' }, { status: 400 });
    }

    const record = await AnalyticsService.ingestPostAnalytics({
      contentProjectId,
      views,
      likes,
      comments,
      shares,
      saves,
      reach,
      ctr,
      watchTimeSeconds,
      followersGained,
    });

    return NextResponse.json({ analyticsRecord: record, message: 'Post analytics ingested successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
