import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { HookService } from '@/lib/ai/hookService';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { ideaId, contentProjectId } = body;

    if (!ideaId && !contentProjectId) {
      return NextResponse.json({ error: 'ideaId or contentProjectId is required' }, { status: 400 });
    }

    let ideaTitle = '';
    let ideaDescription = '';
    let account: any = null;
    let targetIdeaId: string | null = ideaId || null;

    if (ideaId) {
      const idea = await db.idea.findFirst({
        where: { id: ideaId, userId: user.id },
        include: { account: true },
      });
      if (!idea) return NextResponse.json({ error: 'Idea not found' }, { status: 404 });
      ideaTitle = idea.title;
      ideaDescription = idea.description;
      account = idea.account;
    } else if (contentProjectId) {
      const project = await db.contentProject.findFirst({
        where: { id: contentProjectId, userId: user.id },
        include: { account: true, idea: true },
      });
      if (!project) return NextResponse.json({ error: 'Content Project not found' }, { status: 404 });
      ideaTitle = project.title;
      ideaDescription = project.idea?.description || project.title;
      account = project.account;
      targetIdeaId = project.ideaId || null;
    }

    const generatedHooks = await HookService.generateHooks(account, ideaTitle, ideaDescription);

    const savedHooks = [];
    for (const hk of generatedHooks) {
      const savedHook = await db.hook.create({
        data: {
          ideaId: targetIdeaId,
          contentProjectId: contentProjectId || null,
          text: hk.text,
          style: hk.style,
          score: hk.score,
          reason: hk.reason,
          isSelected: false,
          evaluations: {
            create: {
              attention: hk.attention,
              clarity: hk.clarity,
              curiosity: hk.curiosity,
              relevance: hk.relevance,
              speakingQuality: hk.speakingQuality,
              score: hk.score,
              reason: hk.reason,
            },
          },
        },
        include: {
          evaluations: true,
        },
      });
      savedHooks.push(savedHook);
    }

    return NextResponse.json({ hooks: savedHooks, count: savedHooks.length });
  } catch (error: any) {
    console.error('Error generating AI hooks:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
