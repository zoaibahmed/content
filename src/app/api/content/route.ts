import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const accountId = searchParams.get('accountId');
    const status = searchParams.get('status');
    const contentType = searchParams.get('contentType');

    const where: any = { userId: user.id };
    if (accountId && accountId !== 'ALL') where.accountId = accountId;
    if (status && status !== 'ALL') where.status = status;
    if (contentType && contentType !== 'ALL') where.contentType = contentType;

    const contentProjects = await db.contentProject.findMany({
      where,
      include: {
        account: {
          include: {
            identityProfile: true,
            automationSetting: true,
          },
        },
        idea: {
          select: {
            id: true,
            title: true,
            score: true,
          },
        },
        script: {
          select: {
            id: true,
            hookText: true,
            fullText: true,
            targetDuration: true,
            formatRecommendation: true,
            wordCount: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ contentProjects });
  } catch (error) {
    console.error('Error fetching content projects:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { title, accountId, ideaId, contentType = 'Talking Head', status = 'IDEA', scheduledDate } = body;

    if (!title || !accountId) {
      return NextResponse.json(
        { error: 'Title and Account are required' },
        { status: 400 }
      );
    }

    const account = await db.account.findFirst({
      where: { id: accountId, userId: user.id },
    });

    if (!account) return NextResponse.json({ error: 'Invalid account' }, { status: 400 });

    const project = await db.contentProject.create({
      data: {
        userId: user.id,
        accountId,
        ideaId: ideaId || null,
        title,
        contentType,
        status,
        scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
      },
      include: {
        account: {
          select: {
            id: true,
            name: true,
            platform: true,
            username: true,
          },
        },
      },
    });

    return NextResponse.json({ contentProject: project }, { status: 201 });
  } catch (error) {
    console.error('Error creating content project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
