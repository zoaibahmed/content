import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { CredentialValidatorService } from '@/lib/integrations/credentialValidator';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const [accountCount, projectCount, videoJobCount, failedJobsCount, dlqCount, credentials] = await Promise.all([
      db.account.count(),
      db.contentProject.count(),
      db.videoJob.count(),
      db.videoJob.count({ where: { status: 'FAILED' } }),
      db.deadLetterJob.count({ where: { status: 'UNRESOLVED' } }),
      CredentialValidatorService.validateAllCredentials(),
    ]);

    const liveProvidersCount = credentials.filter((c) => c.status === 'CONNECTED').length;

    return NextResponse.json({
      status: 'HEALTHY',
      database: 'CONNECTED',
      accountCount,
      projectCount,
      videoJobCount,
      failedJobsCount,
      dlqUnresolvedCount: dlqCount,
      liveProvidersCount,
      totalProvidersCount: credentials.length,
      mode: liveProvidersCount > 0 ? 'HYBRID_LIVE_INTEGRATED' : 'INTELLIGENT_SIMULATION_FALLBACK',
      credentials,
      uptimeSeconds: process.uptime(),
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
