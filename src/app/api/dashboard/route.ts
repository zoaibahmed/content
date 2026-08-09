import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [
      totalAccounts,
      totalIdeas,
      inProduction,
      scheduledPosts,
      publishedPosts,
      aggregateViews,
      allPublished,
      recentContent,
      pipelineBreakdown,
    ] = await Promise.all([
      db.account.count({ where: { userId: user.id } }),
      db.idea.count({ where: { userId: user.id } }),
      db.contentProject.count({
        where: {
          userId: user.id,
          status: { in: ['SCRIPT', 'PRODUCTION', 'REVIEW'] },
        },
      }),
      db.contentProject.count({
        where: { userId: user.id, status: 'SCHEDULED' },
      }),
      db.contentProject.count({
        where: { userId: user.id, status: 'PUBLISHED' },
      }),
      db.contentProject.aggregate({
        where: { userId: user.id },
        _sum: { views: true },
        _avg: { engagement: true },
      }),
      db.contentProject.findMany({
        where: { userId: user.id, status: 'PUBLISHED' },
        select: { engagement: true },
      }),
      db.contentProject.findMany({
        where: { userId: user.id },
        include: {
          account: {
            select: {
              name: true,
              platform: true,
              username: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
      db.contentProject.groupBy({
        by: ['status'],
        where: { userId: user.id },
        _count: { status: true },
      }),
    ]);

    const totalViews = aggregateViews._sum.views || 0;
    const avgEngagement = aggregateViews._avg.engagement
      ? Number(aggregateViews._avg.engagement.toFixed(1))
      : 0.0;

    // Format pipeline counts
    const pipelineMap = new Map(
      pipelineBreakdown.map((p) => [p.status, p._count.status])
    );

    const pipeline = [
      { stage: 'Ideas', count: await db.idea.count({ where: { userId: user.id } }) },
      { stage: 'Scripts', count: pipelineMap.get('SCRIPT') || 0 },
      { stage: 'Production', count: pipelineMap.get('PRODUCTION') || 0 },
      { stage: 'Review', count: pipelineMap.get('REVIEW') || 0 },
      { stage: 'Scheduled', count: pipelineMap.get('SCHEDULED') || 0 },
      { stage: 'Published', count: pipelineMap.get('PUBLISHED') || 0 },
    ];

    return NextResponse.json({
      stats: {
        totalAccounts,
        totalIdeas,
        inProduction,
        scheduledPosts,
        publishedPosts,
        totalViews,
        engagement: `${avgEngagement}%`,
      },
      pipeline,
      recentContent,
    });
  } catch (error) {
    console.error('Error loading dashboard stats:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
