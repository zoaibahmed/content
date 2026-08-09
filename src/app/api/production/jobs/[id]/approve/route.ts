import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const job = await db.videoJob.findUnique({
      where: { id: params.id },
      include: { contentProject: true },
    });

    if (!job) return NextResponse.json({ error: 'Video job not found' }, { status: 404 });

    // Update content project status to APPROVED
    await db.contentProject.update({
      where: { id: job.contentProjectId },
      data: { status: 'APPROVED' },
    });

    return NextResponse.json({ message: 'Video content project approved by user!' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
