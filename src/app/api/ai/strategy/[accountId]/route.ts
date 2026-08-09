import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { StrategyService } from '@/lib/ai/strategyService';

export async function GET(
  request: Request,
  { params }: { params: { accountId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const account = await db.account.findFirst({
      where: { id: params.accountId, userId: user.id },
      include: {
        brandProfile: true,
        automationSetting: true,
      },
    });

    if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

    const { strategy, pillars } = await StrategyService.getOrCreateStrategy(account);

    return NextResponse.json({ strategy, pillars, account });
  } catch (error: any) {
    console.error('Error fetching account strategy:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { accountId: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { focusTopics, avoidTopics, audiencePainPoints, ctaStrategy, pillars } = body;

    const account = await db.account.findFirst({
      where: { id: params.accountId, userId: user.id },
    });

    if (!account) return NextResponse.json({ error: 'Account not found' }, { status: 404 });

    const updatedStrategy = await db.contentStrategy.upsert({
      where: { accountId: params.accountId },
      update: {
        ...(focusTopics && { focusTopics }),
        ...(avoidTopics && { avoidTopics }),
        ...(audiencePainPoints && { audiencePainPoints }),
        ...(ctaStrategy && { ctaStrategy }),
      },
      create: {
        accountId: params.accountId,
        focusTopics: focusTopics || 'General Niche Focus',
        avoidTopics: avoidTopics || 'Off-brand topics',
        audiencePainPoints: audiencePainPoints || 'General pain points',
        ctaStrategy: ctaStrategy || 'Follow for daily content',
      },
    });

    if (Array.isArray(pillars)) {
      await db.contentPillar.deleteMany({ where: { accountId: params.accountId } });
      for (const p of pillars) {
        if (p.name) {
          await db.contentPillar.create({
            data: {
              accountId: params.accountId,
              name: p.name,
              description: p.description || '',
            },
          });
        }
      }
    }

    const currentPillars = await db.contentPillar.findMany({ where: { accountId: params.accountId } });

    return NextResponse.json({ strategy: updatedStrategy, pillars: currentPillars });
  } catch (error: any) {
    console.error('Error updating content strategy:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
