import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const accounts = await db.account.findMany({
      where: { userId: user.id },
      include: {
        brandProfile: true,
        identityProfile: true,
        automationSetting: true,
        _count: {
          select: {
            ideas: true,
            contentProjects: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ accounts });
  } catch (error) {
    console.error('Error fetching accounts:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const {
      name,
      platform,
      username,
      niche,
      targetAudience,
      language = 'English',
      country = 'United States',
      contentTone = 'Professional',
      contentStyle = 'Educational',
      postingFrequency = 'Daily',
      preferredPostingTime = '09:00 AM',
      automationMode = 'REVIEW',
    } = body;

    if (!name || !platform || !username || !niche || !targetAudience) {
      return NextResponse.json(
        { error: 'Missing required account fields' },
        { status: 400 }
      );
    }

    const account = await db.account.create({
      data: {
        userId: user.id,
        name,
        platform,
        username,
        niche,
        targetAudience,
        language,
        country,
        contentTone,
        contentStyle,
        postingFrequency,
        preferredPostingTime,
        automationMode,
        isEnabled: true,
        brandProfile: {
          create: {
            primaryColor: '#0f172a',
            secondaryColor: '#64748b',
            fonts: 'Inter, sans-serif',
            visualStyle: 'Clean SaaS',
          },
        },
        identityProfile: {
          create: {
            voiceId: 'en-US-Standard-A',
            videoStyle: 'Talking Head',
          },
        },
        automationSetting: {
          create: {
            preferredDuration: '30-60 seconds',
            defaultFormat: 'Talking Head',
            language,
            tone: contentTone,
            ctaStyle: 'Follow for daily content',
            captionStyle: 'Clean with bullet points',
            hashtagStrategy: '5 niche relevant hashtags',
            postingFrequency,
            approvalMode: automationMode === 'AUTO' ? 'Auto Publish' : 'Manual Review',
          },
        },
      },
      include: {
        brandProfile: true,
        identityProfile: true,
        automationSetting: true,
      },
    });

    return NextResponse.json({ account }, { status: 201 });
  } catch (error) {
    console.error('Error creating account:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
