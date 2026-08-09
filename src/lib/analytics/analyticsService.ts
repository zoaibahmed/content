import { db } from '@/lib/db';
import { AnalyticsExecutionMode } from '../publishing/types';

export interface IngestAnalyticsParams {
  contentProjectId: string;
  views?: number;
  likes?: number;
  comments?: number;
  shares?: number;
  saves?: number;
  reach?: number;
  ctr?: number;
  watchTimeSeconds?: number;
  followersGained?: number;
  isLive?: boolean;
}

export class AnalyticsService {
  static async ingestPostAnalytics(params: IngestAnalyticsParams) {
    const project = await db.contentProject.findUnique({
      where: { id: params.contentProjectId },
      include: { account: true, script: true },
    });

    if (!project) throw new Error(`Content Project ${params.contentProjectId} not found`);

    const views = params.views ?? Math.floor(Math.random() * 18000) + 2500;
    const likes = params.likes ?? Math.floor(views * 0.08);
    const comments = params.comments ?? Math.floor(views * 0.015);
    const shares = params.shares ?? Math.floor(views * 0.02);
    const saves = params.saves ?? Math.floor(views * 0.035);
    const reach = params.reach ?? Math.floor(views * 1.35);

    const engagementTotal = likes + comments + shares + saves;
    const engagementRate = Number(((engagementTotal / (views || 1)) * 100).toFixed(2));
    const ctr = params.ctr ?? Number((Math.random() * 3.5 + 1.2).toFixed(2));
    const watchTimeSeconds = params.watchTimeSeconds ?? 42.5;
    const followersGained = params.followersGained ?? Math.floor(views * 0.004);

    const executionMode: AnalyticsExecutionMode = params.isLive
      ? 'LIVE_ANALYTICS'
      : 'SIMULATION_ANALYTICS';

    // Store per-post analytics
    const analyticsRecord = await db.contentAnalytics.create({
      data: {
        accountId: project.accountId,
        contentProjectId: project.id,
        platform: project.account.platform || 'Instagram',
        views,
        likes,
        comments,
        shares,
        saves,
        reach,
        engagementRate,
        ctr,
        watchTimeSeconds,
        followersGained,
        executionMode,
      },
    });

    // Update project metrics summary
    await db.contentProject.update({
      where: { id: project.id },
      data: { views, engagement: engagementRate },
    });

    // Aggregate channel-level analytics for account
    await this.recalculateAccountAnalytics(project.accountId);

    return analyticsRecord;
  }

  static async recalculateAccountAnalytics(accountId: string) {
    const allPostAnalytics = await db.contentAnalytics.findMany({
      where: { accountId },
    });

    const totalViews = allPostAnalytics.reduce((acc, curr) => acc + curr.views, 0);
    const totalFollowers = allPostAnalytics.reduce((acc, curr) => acc + curr.followersGained, 0);

    const avgEngagement =
      allPostAnalytics.length > 0
        ? Number(
            (
              allPostAnalytics.reduce((acc, curr) => acc + curr.engagementRate, 0) /
              allPostAnalytics.length
            ).toFixed(2)
          )
        : 0.0;

    const avgWatchTime =
      allPostAnalytics.length > 0
        ? Number(
            (
              allPostAnalytics.reduce((acc, curr) => acc + curr.watchTimeSeconds, 0) /
              allPostAnalytics.length
            ).toFixed(2)
          )
        : 0.0;

    await db.accountAnalytics.upsert({
      where: { accountId },
      update: {
        totalViews,
        totalEngagement: avgEngagement,
        totalFollowers,
        averageWatchTime: avgWatchTime,
      },
      create: {
        accountId,
        totalViews,
        totalEngagement: avgEngagement,
        totalFollowers,
        averageWatchTime: avgWatchTime,
        topPerformingTopic: 'Stock Analysis & Educational Breakdowns',
        bestPostingHour: '09:00 AM EST',
      },
    });
  }
}
