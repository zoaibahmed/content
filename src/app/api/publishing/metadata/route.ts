import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { MetadataOptimizerService } from '@/lib/publishing/metadataOptimizer';

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { contentProjectId, platform } = body;

    if (!contentProjectId) {
      return NextResponse.json({ error: 'contentProjectId is required' }, { status: 400 });
    }

    const project = await db.contentProject.findUnique({
      where: { id: contentProjectId },
      include: { script: true, account: true },
    });

    if (!project || !project.script) {
      return NextResponse.json({ error: 'Content Project or Script not found' }, { status: 404 });
    }

    const metadataRes = await MetadataOptimizerService.generateMetadata({
      accountId: project.accountId,
      ideaTitle: project.title,
      scriptFullText: project.script.fullText,
      platform: platform || (project.account.platform as any),
    });

    // Save to database
    const metadata = await db.publishingMetadata.upsert({
      where: { contentProjectId: project.id },
      update: {
        platform: metadataRes.platform,
        title: metadataRes.title,
        description: metadataRes.description,
        hashtags: metadataRes.hashtags,
        ctaLine: metadataRes.ctaLine,
      },
      create: {
        accountId: project.accountId,
        contentProjectId: project.id,
        platform: metadataRes.platform,
        title: metadataRes.title,
        description: metadataRes.description,
        hashtags: metadataRes.hashtags,
        ctaLine: metadataRes.ctaLine,
      },
    });

    return NextResponse.json({ metadata, message: 'Publishing metadata optimized' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
