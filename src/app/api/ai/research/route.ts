import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ResearchService } from '@/lib/ai/researchService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { accountId, topicQuery } = body;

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

    const research = await ResearchService.discoverResearch(account, topicQuery);

    return NextResponse.json({ research, count: research.length });
  } catch (error: any) {
    console.error('Error running AI research:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
