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

    const where: any = { userId: user.id };
    if (accountId && accountId !== 'ALL') where.accountId = accountId;
    if (status && status !== 'ALL') where.status = status;

    const ideas = await db.idea.findMany({
      where,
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
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ ideas });
  } catch (error) {
    console.error('Error fetching ideas:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { title, description, accountId, category = 'General', status = 'NEW', score = 0 } = body;

    if (!title || !accountId) {
      return NextResponse.json(
        { error: 'Title and Account assignment are required' },
        { status: 400 }
      );
    }

    // Verify account belongs to user
    const account = await db.account.findFirst({
      where: { id: accountId, userId: user.id },
    });

    if (!account) {
      return NextResponse.json({ error: 'Invalid account ID' }, { status: 400 });
    }

    const idea = await db.idea.create({
      data: {
        userId: user.id,
        accountId,
        title,
        description: description || '',
        category,
        status,
        score: Number(score) || 0,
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

    // If status is APPROVED, auto-create a ContentProject entry in IDEA status
    if (status === 'APPROVED') {
      await db.contentProject.create({
        data: {
          userId: user.id,
          accountId,
          ideaId: idea.id,
          title: idea.title,
          contentType: account.contentStyle || 'Talking Head',
          status: 'IDEA',
        },
      });
    }

    return NextResponse.json({ idea }, { status: 201 });
  } catch (error) {
    console.error('Error creating idea:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
