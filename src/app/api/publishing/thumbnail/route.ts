import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { ThumbnailGeneratorService } from '@/lib/publishing/thumbnailGenerator';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { accountId, contentProjectId, headlineText } = body;

    if (!accountId) {
      return NextResponse.json({ error: 'accountId is required' }, { status: 400 });
    }

    const thumbnail = await ThumbnailGeneratorService.generateThumbnail({
      accountId,
      contentProjectId,
      headlineText: headlineText || 'TOP CONTENT BREAKDOWN',
    });

    return NextResponse.json({ thumbnail, message: 'Account-branded thumbnail generated' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
