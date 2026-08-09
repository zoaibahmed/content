import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { title, contentType, status, scheduledDate, publishedDate, views, engagement } = body;

    const existing = await db.contentProject.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existing) return NextResponse.json({ error: 'Content project not found' }, { status: 404 });

    const updated = await db.contentProject.update({
      where: { id: params.id },
      data: {
        ...(title && { title }),
        ...(contentType && { contentType }),
        ...(status && { status }),
        ...(scheduledDate !== undefined && {
          scheduledDate: scheduledDate ? new Date(scheduledDate) : null,
        }),
        ...(publishedDate !== undefined && {
          publishedDate: publishedDate ? new Date(publishedDate) : null,
        }),
        ...(views !== undefined && { views: Number(views) }),
        ...(engagement !== undefined && { engagement: Number(engagement) }),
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

    return NextResponse.json({ contentProject: updated });
  } catch (error) {
    console.error('Error updating content project:', error);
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

    const existing = await db.contentProject.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existing) return NextResponse.json({ error: 'Content project not found' }, { status: 404 });

    await db.contentProject.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Content project deleted' });
  } catch (error) {
    console.error('Error deleting content project:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
