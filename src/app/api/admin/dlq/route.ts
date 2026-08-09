import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const deadLetterJobs = await db.deadLetterJob.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const errorLogs = await db.systemErrorLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    return NextResponse.json({
      deadLetterJobs,
      errorLogs,
      unresolvedCount: deadLetterJobs.filter((j) => j.status === 'UNRESOLVED').length,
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
    const { deadLetterJobId, action } = body; // action: 'RETRY' | 'DISCARD'

    if (!deadLetterJobId) {
      return NextResponse.json({ error: 'deadLetterJobId is required' }, { status: 400 });
    }

    const job = await db.deadLetterJob.findUnique({
      where: { id: deadLetterJobId },
    });

    if (!job) return NextResponse.json({ error: 'Dead Letter Job not found' }, { status: 404 });

    const newStatus = action === 'DISCARD' ? 'DISCARDED' : 'RETRIED';

    const updatedJob = await db.deadLetterJob.update({
      where: { id: deadLetterJobId },
      data: {
        status: newStatus,
        retryCount: job.retryCount + 1,
      },
    });

    return NextResponse.json({ job: updatedJob, message: `Dead Letter Job ${action === 'DISCARD' ? 'discarded' : 'retried'}` });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
