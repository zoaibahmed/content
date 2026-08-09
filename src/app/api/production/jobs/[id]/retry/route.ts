import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { JobPipelineService } from '@/lib/production/jobPipeline';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json().catch(() => ({}));
    const { stage } = body;

    const job = await db.videoJob.findUnique({
      where: { id: params.id },
    });

    if (!job) return NextResponse.json({ error: 'Video job not found' }, { status: 404 });

    // Restart processing asynchronously
    JobPipelineService.processJob(job.id, stage).catch((err) => {
      console.error(`Retry error for Job ${job.id}:`, err);
    });

    return NextResponse.json({ message: `Retrying job ${params.id}${stage ? ` at stage ${stage}` : ''}` });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
