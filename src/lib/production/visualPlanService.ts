import { VisualPlan, VisualScene } from './types';
import { db } from '@/lib/db';

export class VisualPlanService {
  static async createVisualPlan(
    accountId: string,
    scriptText: string,
    targetDuration: number = 60
  ): Promise<VisualPlan> {
    const account = await db.account.findUnique({
      where: { id: accountId },
    });

    const isFinancial = account?.niche.toLowerCase().includes('finance') || account?.niche.toLowerCase().includes('stock');

    const sceneDuration = Math.round(targetDuration / 4);

    const scenes: VisualScene[] = [
      {
        sceneNumber: 1,
        startTime: 0,
        endTime: sceneDuration,
        type: 'PRESENTER',
        promptOrText: 'Opening spoken hook with talking head presenter.',
        assetUrl: `/assets/broll/presenter_hook_${accountId}.mp4`,
      },
      {
        sceneNumber: 2,
        startTime: sceneDuration,
        endTime: sceneDuration * 2,
        type: isFinancial ? 'CHART_INFOGRAPHIC' : 'BROLL_OVERLAY',
        promptOrText: isFinancial
          ? 'Stock candlestick chart overlay showing high dividend yield growth.'
          : 'High-contrast visual motion graphic overlay demonstrating concept.',
        assetUrl: isFinancial
          ? '/assets/broll/financial_chart_q4.jpg'
          : '/assets/broll/tech_innovation_broll.mp4',
      },
      {
        sceneNumber: 3,
        startTime: sceneDuration * 2,
        endTime: sceneDuration * 3,
        type: 'PRESENTER',
        promptOrText: 'Talking head presenter delivering core value point.',
        assetUrl: `/assets/broll/presenter_value_${accountId}.mp4`,
      },
      {
        sceneNumber: 4,
        startTime: sceneDuration * 3,
        endTime: targetDuration,
        type: 'BROLL_OVERLAY',
        promptOrText: 'Call to action card with account logo & social media handle.',
        assetUrl: `/assets/broll/cta_overlay_${accountId}.png`,
      },
    ];

    const brollAssets = [
      {
        url: isFinancial ? '/assets/broll/financial_chart_q4.jpg' : '/assets/broll/tech_innovation_broll.mp4',
        concept: isFinancial ? 'Stock Dividend Infographic' : 'AI Technology B-Roll',
      },
      {
        url: `/assets/broll/cta_overlay_${accountId}.png`,
        concept: 'CTA Handle Graphic',
      },
    ];

    return { scenes, brollAssets };
  }
}
