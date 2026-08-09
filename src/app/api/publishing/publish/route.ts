import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { SocialPublisherService } from '@/lib/publishing/socialPublishers';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, accountId, platform } = body;

    if (!contentProjectId || !accountId) {
      return NextResponse.json({ error: 'contentProjectId and accountId are required' }, { status: 400 });
    }

    const pubRes = await SocialPublisherService.publishContent({
      contentProjectId,
      accountId,
      platform: platform || 'Instagram',
    });

    return NextResponse.json({ publication: pubRes, message: 'Content published successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
