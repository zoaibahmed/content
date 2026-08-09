import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { CredentialValidatorService } from '@/lib/integrations/credentialValidator';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const credentialStatuses = await CredentialValidatorService.validateAllCredentials();

    const liveCount = credentialStatuses.filter((c) => c.status === 'CONNECTED').length;

    return NextResponse.json({
      credentialStatuses,
      liveCount,
      totalCount: credentialStatuses.length,
      mode: liveCount > 0 ? 'HYBRID_LIVE_INTEGRATED' : 'INTELLIGENT_SIMULATION_FALLBACK',
    });
  } catch (error: any) {
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
