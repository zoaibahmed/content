import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const versions = await db.scriptVersion.findMany({
      where: { scriptId: params.id },
      orderBy: { versionNumber: 'desc' },
    });

    return NextResponse.json({ versions, count: versions.length });
  } catch (error: any) {
    console.error('Error fetching script versions:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
