import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { SchedulerWorkerService } from '@/lib/publishing/schedulerWorker';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const scheduled = await db.contentProject.findMany({
      where: {
        status: { in: ['APPROVED', 'SCHEDULED', 'PUBLISHED'] },
      },
      include: {
        account: true,
        publicationRecords: true,
      },
      orderBy: { scheduledDate: 'asc' },
    });

    return NextResponse.json({ scheduledProjects: scheduled });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Trigger background scheduler worker
    const workerResult = await SchedulerWorkerService.processScheduledQueue();

    return NextResponse.json({
      message: `Processed ${workerResult.processedCount} scheduled publishing tasks`,
      workerResult,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
