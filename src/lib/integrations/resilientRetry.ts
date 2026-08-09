import { db } from '@/lib/db';

export interface RetryOptions {
  maxRetries?: number;
  initialDelayMs?: number;
  taskName: string;
  providerName: string;
}

export class ResilientRetryService {
  static async executeWithRetry<T>(
    operation: () => Promise<T>,
    options: RetryOptions,
    payload?: any
  ): Promise<T> {
    const maxRetries = options.maxRetries ?? 3;
    let delay = options.initialDelayMs ?? 300;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (err: any) {
        console.warn(`[Retry Attempt ${attempt}/${maxRetries}] Task "${options.taskName}" failed:`, err.message);

        // Log to SystemErrorLog
        await db.systemErrorLog.create({
          data: {
            task: options.taskName,
            provider: options.providerName,
            errorType: 'API_ERROR',
            errorMessage: err.message || 'Operation failed',
            stackTrace: err.stack || null,
            retryCount: attempt,
            isResolved: attempt < maxRetries,
          },
        });

        if (attempt === maxRetries) {
          // Send unrecoverable failure to Dead Letter Queue (DLQ)
          await db.deadLetterJob.create({
            data: {
              jobType: options.taskName,
              payloadJson: JSON.stringify(payload || { task: options.taskName }),
              failureReason: err.message || 'Exceeded maximum retry limit',
              status: 'UNRESOLVED',
              retryCount: attempt,
            },
          });

          throw err;
        }

        // Exponential backoff delay
        await new Promise((r) => setTimeout(r, delay));
        delay *= 2;
      }
    }

    throw new Error(`Task ${options.taskName} failed after ${maxRetries} attempts`);
  }
}
