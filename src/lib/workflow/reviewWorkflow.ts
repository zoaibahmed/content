import { db } from '@/lib/db';

export type ReviewStage = 'IDEA' | 'SCRIPT' | 'VIDEO' | 'PUBLISHING';
export type ReviewGateStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REVISION_REQUESTED' | 'REJECTED';

export class ReviewWorkflowService {
  static async getOrCreateReviewGate(contentProjectId: string, stage: ReviewStage) {
    const project = await db.contentProject.findUnique({
      where: { id: contentProjectId },
      include: { account: true },
    });

    if (!project) throw new Error(`Content Project ${contentProjectId} not found`);

    let gate = await db.contentReviewGate.findFirst({
      where: { contentProjectId, stage },
    });

    if (!gate) {
      const isAuto = project.account.automationMode === 'AUTO';
      gate = await db.contentReviewGate.create({
        data: {
          accountId: project.accountId,
          contentProjectId: project.id,
          stage,
          status: isAuto ? 'APPROVED' : 'PENDING_REVIEW',
          comments: isAuto ? 'Auto-approved by account automation mode' : 'Awaiting human review approval',
          reviewedBy: isAuto ? 'Autonomous AI Engine' : 'Human Admin Reviewer',
          reviewedAt: isAuto ? new Date() : null,
        },
      });
    }

    return gate;
  }

  static async submitReviewDecision(
    contentProjectId: string,
    stage: ReviewStage,
    decision: ReviewGateStatus,
    comments?: string
  ) {
    const project = await db.contentProject.findUnique({
      where: { id: contentProjectId },
    });

    if (!project) throw new Error(`Content Project ${contentProjectId} not found`);

    const gate = await db.contentReviewGate.upsert({
      where: {
        id: (
          await db.contentReviewGate.findFirst({
            where: { contentProjectId, stage },
          })
        )?.id || 'non_existent_id',
      },
      update: {
        status: decision,
        comments: comments || `Review decision: ${decision}`,
        reviewedAt: new Date(),
      },
      create: {
        accountId: project.accountId,
        contentProjectId,
        stage,
        status: decision,
        comments: comments || `Review decision: ${decision}`,
        reviewedBy: 'Human Admin Reviewer',
        reviewedAt: new Date(),
      },
    });

    // Advance project status if approved
    if (decision === 'APPROVED') {
      let nextStatus = project.status;
      if (stage === 'IDEA') nextStatus = 'SCRIPT';
      if (stage === 'SCRIPT') nextStatus = 'PRODUCTION';
      if (stage === 'VIDEO') nextStatus = 'REVIEW';
      if (stage === 'PUBLISHING') nextStatus = 'APPROVED';

      await db.contentProject.update({
        where: { id: contentProjectId },
        data: { status: nextStatus },
      });
    }

    return gate;
  }
}
