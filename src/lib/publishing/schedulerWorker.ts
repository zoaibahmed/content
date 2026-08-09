import { db } from '@/lib/db';
import { SocialPublisherService } from './socialPublishers';
import { SocialPlatform } from './types';

export class SchedulerWorkerService {
  static async processScheduledQueue() {
    const now = new Date();

    // Find all content projects scheduled for now or earlier
    const pendingProjects = await db.contentProject.findMany({
      where: {
        status: { in: ['APPROVED', 'SCHEDULED'] },
        scheduledDate: { lte: now },
      },
      include: { account: true },
    });

    const results = [];

    for (const proj of pendingProjects) {
      try {
        const platform = (proj.account.platform as SocialPlatform) || 'Instagram';
        const pubRes = await SocialPublisherService.publishContent({
          contentProjectId: proj.id,
          accountId: proj.accountId,
          platform,
        });

        results.push({
          projectId: proj.id,
          title: proj.title,
          status: pubRes.status,
          executionMode: pubRes.executionMode,
          postUrl: pubRes.postUrl,
        });
      } catch (err: any) {
        console.error(`Scheduler worker failed to publish project ${proj.id}:`, err.message);

        await db.publicationRecord.create({
          data: {
            accountId: proj.accountId,
            contentProjectId: proj.id,
            platform: proj.account.platform || 'Instagram',
            status: 'FAILED',
            errorMessage: err.message,
            executionMode: 'SIMULATION_PUBLISHING',
          },
        });

        results.push({
          projectId: proj.id,
          title: proj.title,
          status: 'FAILED',
          error: err.message,
        });
      }
    }

    return {
      processedCount: results.length,
      results,
    };
  }
}
