import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(request: Request, { params }: { params: { accountId: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const presets = await db.videoPreset.findMany({
      where: { accountId: params.accountId },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json({ presets });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: { params: { accountId: string } }) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { name, aspectRatio, presenterStyle, brollStyle, captionPosition, captionFontSize, captionColor } = body;

    const preset = await db.videoPreset.create({
      data: {
        accountId: params.accountId,
        name: name || 'Custom Video Preset',
        aspectRatio: aspectRatio || '9:16',
        presenterStyle: presenterStyle || 'Talking Head',
        brollStyle: brollStyle || 'Educational Overlay',
        captionPosition: captionPosition || 'Bottom Center',
        captionFontSize: captionFontSize || 'Medium (24px)',
        captionColor: captionColor || '#ffffff',
      },
    });

    return NextResponse.json({ preset, message: 'Video preset saved' });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
