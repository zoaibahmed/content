import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ScriptImprovementService } from '@/lib/ai/scriptImprovementService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { scriptId, instruction } = body;

    if (!scriptId || !instruction) {
      return NextResponse.json({ error: 'scriptId and instruction are required' }, { status: 400 });
    }

    const script = await db.script.findFirst({
      where: { id: scriptId },
      include: {
        account: true,
        versions: { orderBy: { versionNumber: 'desc' } },
      },
    });

    if (!script) return NextResponse.json({ error: 'Script not found' }, { status: 404 });

    const currentPayload = {
      title: script.title,
      hookText: script.hookText,
      introText: script.introText,
      mainValueText: script.mainValueText,
      examplesText: script.examplesText,
      ctaText: script.ctaText,
      fullText: script.fullText,
      formatRecommendation: script.formatRecommendation,
      formatReason: script.formatReason,
      targetDuration: script.targetDuration,
      wordCount: script.wordCount,
    };

    const improvedPayload = await ScriptImprovementService.improveScript(
      script.account,
      currentPayload,
      instruction
    );

    const newVersionNumber = script.currentVersion + 1;

    // Create a new ScriptVersion record without overwriting original script unless user accepts
    const newVersion = await db.scriptVersion.create({
      data: {
        scriptId: script.id,
        versionNumber: newVersionNumber,
        instruction: instruction,
        fullText: improvedPayload.fullText,
        hookText: improvedPayload.hookText,
        introText: improvedPayload.introText,
        mainValueText: improvedPayload.mainValueText,
        examplesText: improvedPayload.examplesText,
        ctaText: improvedPayload.ctaText,
        provider: 'AI Script Improvement Engine',
        model: 'Strong Tier Model',
      },
    });

    return NextResponse.json({
      improvedScript: improvedPayload,
      version: newVersion,
      originalScript: script,
    });
  } catch (error: any) {
    console.error('Error improving script:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
