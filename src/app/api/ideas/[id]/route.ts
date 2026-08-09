import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const idea = await db.idea.findFirst({
      where: { id: params.id, userId: user.id },
      include: {
        account: true,
        contentProjects: true,
      },
    });

    if (!idea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });

    return NextResponse.json({ idea });
  } catch (error) {
    console.error('Error fetching idea:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { title, description, accountId, category, status, score } = body;

    const existingIdea = await db.idea.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingIdea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });

    if (accountId) {
      const account = await db.account.findFirst({
        where: { id: accountId, userId: user.id },
      });
      if (!account) return NextResponse.json({ error: 'Invalid account' }, { status: 400 });
    }

    const updatedIdea = await db.idea.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(description !== undefined && { description }),
        ...(accountId && { accountId }),
        ...(category && { category }),
        ...(status && { status }),
        ...(score !== undefined && { score: Number(score) }),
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

    // If idea transitioned to APPROVED and has no ContentProject, create one
    if (status === 'APPROVED' && existingIdea.status !== 'APPROVED') {
      const existingProject = await db.contentProject.findFirst({
        where: { ideaId: params.id },
      });
      if (!existingProject) {
        await db.contentProject.create({
          data: {
            userId: user.id,
            accountId: updatedIdea.accountId,
            ideaId: updatedIdea.id,
            title: updatedIdea.title,
            contentType: 'Educational',
            status: 'IDEA',
          },
        });
      }
    }

    return NextResponse.json({ idea: updatedIdea });
  } catch (error) {
    console.error('Error updating idea:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const existingIdea = await db.idea.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingIdea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });

    await db.idea.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Idea deleted' });
  } catch (error) {
    console.error('Error deleting idea:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
