import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { scriptId, candidateScript } = body;

    if (!scriptId || !candidateScript) {
      return NextResponse.json({ error: 'scriptId and candidateScript are required' }, { status: 400 });
    }

    const script = await db.script.findUnique({
      where: { id: scriptId },
      include: { versions: { orderBy: { versionNumber: 'desc' } } },
    });

    if (!script) {
      return NextResponse.json({ error: 'Script not found' }, { status: 404 });
    }

    const newVersionNumber = (script.currentVersion || 1) + 1;

    // 1. Create ScriptVersion record for version history
    await db.scriptVersion.create({
      data: {
        scriptId: script.id,
        versionNumber: newVersionNumber,
        instruction: candidateScript.instruction || 'Applied AI Revision',
        fullText: candidateScript.fullText,
        hookText: candidateScript.hookText,
        introText: candidateScript.introText,
        mainValueText: candidateScript.mainValueText,
        examplesText: candidateScript.examplesText,
        ctaText: candidateScript.ctaText,
        provider: 'AI Script Revision Engine',
        model: 'Dynamic AI Revision',
      },
    });

    // 2. Update the active script in the database
    const updatedScript = await db.script.update({
      where: { id: scriptId },
      data: {
        title: candidateScript.title || script.title,
        hookText: candidateScript.hookText,
        introText: candidateScript.introText,
        mainValueText: candidateScript.mainValueText,
        examplesText: candidateScript.examplesText,
        ctaText: candidateScript.ctaText,
        fullText: candidateScript.fullText,
        wordCount: candidateScript.wordCount || candidateScript.fullText.split(/\s+/).filter(Boolean).length,
        currentVersion: newVersionNumber,
      },
      include: {
        versions: { orderBy: { versionNumber: 'desc' } },
      },
    });

    return NextResponse.json({
      success: true,
      script: updatedScript,
    });
  } catch (error: any) {
    console.error('[ScriptApply] Error applying improved script:', error);
    return NextResponse.json({ error: error.message || 'Failed to apply improved script' }, { status: 500 });
  }
}
