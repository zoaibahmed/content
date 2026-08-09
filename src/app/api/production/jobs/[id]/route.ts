import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const job = await db.videoJob.findUnique({
      where: { id: params.id },
      include: {
        account: {
          include: { brandProfile: true, identityProfile: true, automationSetting: true },
        },
        contentProject: {
          include: { script: true },
        },
        assets: true,
        jobLogs: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!job) return NextResponse.json({ error: 'Video job not found' }, { status: 404 });

    return NextResponse.json({ job });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
