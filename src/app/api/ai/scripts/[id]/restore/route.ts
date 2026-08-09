import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { versionId } = body;

    if (!versionId) {
      return NextResponse.json({ error: 'versionId is required' }, { status: 400 });
    }

    const version = await db.scriptVersion.findFirst({
      where: { id: versionId, scriptId: params.id },
    });

    if (!version) return NextResponse.json({ error: 'Script version not found' }, { status: 404 });

    const wordCount = version.fullText.split(/\s+/).filter(Boolean).length;

    const updatedScript = await db.script.update({
      where: { id: params.id },
      data: {
        fullText: version.fullText,
        hookText: version.hookText,
        introText: version.introText,
        mainValueText: version.mainValueText,
        examplesText: version.examplesText,
        ctaText: version.ctaText,
        wordCount,
        currentVersion: version.versionNumber,
      },
      include: {
        versions: { orderBy: { versionNumber: 'desc' } },
      },
    });

    return NextResponse.json({ script: updatedScript, restoredVersion: version });
  } catch (error: any) {
    console.error('Error restoring script version:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
