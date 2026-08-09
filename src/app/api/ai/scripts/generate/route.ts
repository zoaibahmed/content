import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { ScriptService } from '@/lib/ai/scriptService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, ideaId, selectedHook, targetDuration = '60 sec' } = body;

    let targetProject: any = null;
    let account: any = null;
    let title = '';
    let description = '';

    if (contentProjectId) {
      targetProject = await db.contentProject.findFirst({
        where: { id: contentProjectId, userId: user.id },
        include: { account: true, idea: true },
      });
      if (!targetProject) return NextResponse.json({ error: 'Content Project not found' }, { status: 404 });
      account = targetProject.account;
      title = targetProject.title;
      description = targetProject.idea?.description || targetProject.title;
    } else if (ideaId) {
      const idea = await db.idea.findFirst({
        where: { id: ideaId, userId: user.id },
        include: { account: true },
      });
      if (!idea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });
      account = idea.account;
      title = idea.title;
      description = idea.description;

      // Auto-create or find associated ContentProject
      targetProject = await db.contentProject.findFirst({
        where: { ideaId: idea.id },
      });
      if (!targetProject) {
        targetProject = await db.contentProject.create({
          data: {
            userId: user.id,
            accountId: account.id,
            ideaId: idea.id,
            title: idea.title,
            contentType: 'Educational',
            status: 'SCRIPT',
          },
        });
      }
    } else {
      return NextResponse.json({ error: 'contentProjectId or ideaId is required' }, { status: 400 });
    }

    const scriptPayload = await ScriptService.generateScript(
      account,
      title,
      description,
      selectedHook || `Stop making this mistake in ${account.niche}`,
      targetDuration
    );

    // Upsert Script & initial Version 1
    const script = await db.script.upsert({
      where: { contentProjectId: targetProject.id },
      create: {
        contentProjectId: targetProject.id,
        ideaId: targetProject.ideaId || ideaId || null,
        accountId: account.id,
        title: scriptPayload.title,
        hookText: scriptPayload.hookText,
        introText: scriptPayload.introText,
        mainValueText: scriptPayload.mainValueText,
        examplesText: scriptPayload.examplesText,
        ctaText: scriptPayload.ctaText,
        fullText: scriptPayload.fullText,
        formatRecommendation: scriptPayload.formatRecommendation,
        formatReason: scriptPayload.formatReason,
        targetDuration: scriptPayload.targetDuration,
        wordCount: scriptPayload.wordCount,
        currentVersion: 1,
        versions: {
          create: {
            versionNumber: 1,
            instruction: 'Initial Script Generation',
            fullText: scriptPayload.fullText,
            hookText: scriptPayload.hookText,
            introText: scriptPayload.introText,
            mainValueText: scriptPayload.mainValueText,
            examplesText: scriptPayload.examplesText,
            ctaText: scriptPayload.ctaText,
            provider: 'AI Script Generator',
            model: 'Strong Tier Model',
          },
        },
      },
      update: {
        title: scriptPayload.title,
        hookText: scriptPayload.hookText,
        introText: scriptPayload.introText,
        mainValueText: scriptPayload.mainValueText,
        examplesText: scriptPayload.examplesText,
        ctaText: scriptPayload.ctaText,
        fullText: scriptPayload.fullText,
        formatRecommendation: scriptPayload.formatRecommendation,
        formatReason: scriptPayload.formatReason,
        targetDuration: scriptPayload.targetDuration,
        wordCount: scriptPayload.wordCount,
        currentVersion: { increment: 1 },
      },
      include: {
        versions: { orderBy: { versionNumber: 'desc' } },
        contentProject: true,
      },
    });

    // Update ContentProject status to SCRIPT and contentType to recommended format
    await db.contentProject.update({
      where: { id: targetProject.id },
      data: {
        status: 'SCRIPT',
        contentType: scriptPayload.formatRecommendation || targetProject.contentType,
      },
    });

    return NextResponse.json({ script, scriptPayload });
  } catch (error: any) {
    console.error('Error generating AI script:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
