import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { JobPipelineService } from '@/lib/production/jobPipeline';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, aspectRatio, presetName, sceneMode, customSceneUrl, customBrollUrl } = body;

    if (!contentProjectId) {
      return NextResponse.json({ error: 'contentProjectId is required' }, { status: 400 });
    }

    const job = await JobPipelineService.createJob(
      contentProjectId,
      aspectRatio || '9:16',
      presetName,
      sceneMode || 'DYNAMIC_MULTI_SCENE',
      customSceneUrl,
      customBrollUrl
    );

    return NextResponse.json({ job, message: 'Video production job queued successfully' });
  } catch (error: any) {
    console.error('Error starting video job:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const jobs = await db.videoJob.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        account: true,
        contentProject: true,
        assets: true,
      },
    });

    return NextResponse.json({ jobs });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
