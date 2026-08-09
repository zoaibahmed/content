import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const settings = await db.systemSetting.findMany();

    const formatted: Record<string, string> = {};
    settings.forEach((s) => {
      formatted[s.key] = s.value;
    });

    return NextResponse.json({ settings: formatted });
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const { settings } = body; // Record<key, value>

    if (!settings || typeof settings !== 'object') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const updates = Object.entries(settings).map(([key, value]) => {
      let category = 'GENERAL';
      if (key.includes('provider') || key.includes('api_key')) category = 'AI_PROVIDERS';
      if (key.includes('connected') || key.includes('instagram') || key.includes('youtube') || key.includes('facebook') || key.includes('tiktok')) category = 'SOCIAL_PLATFORMS';

      return db.systemSetting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value), category },
      });
    });

    await Promise.all(updates);

    return NextResponse.json({ success: true, message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
