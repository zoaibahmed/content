import { db } from '../db';

export async function logAIRequest(params: {
  provider: string;
  model: string;
  task: string;
  accountId?: string;
  promptTokens?: number;
  completionTokens?: number;
  estimatedCost?: number;
  status?: 'SUCCESS' | 'FAILED';
  errorMessage?: string;
  durationMs: number;
}) {
  try {
    const log = await db.aIRequestLog.create({
      data: {
        provider: params.provider,
        model: params.model,
        task: params.task,
        accountId: params.accountId || null,
        promptTokens: params.promptTokens || 0,
        completionTokens: params.completionTokens || 0,
        estimatedCost: params.estimatedCost || 0.0001,
        status: params.status || 'SUCCESS',
        errorMessage: params.errorMessage || null,
        durationMs: params.durationMs,
      },
    });
    return log;
  } catch (error) {
    console.error('Failed to log AI request:', error);
  }
}
