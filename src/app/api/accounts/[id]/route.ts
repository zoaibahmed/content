import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

// Allow up to 10MB body — needed for base64 avatar photo uploads
export const config = {
  api: { bodyParser: { sizeLimit: '10mb' } },
};

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const account = await db.account.findFirst({
      where: { id: params.id, userId: user.id },
      include: {
        brandProfile: true,
        identityProfile: true,
        automationSetting: true,
        ideas: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
        contentProjects: {
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!account) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    return NextResponse.json({ account });
  } catch (error) {
    console.error('Error fetching account:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } }
) {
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
      language,
      country,
      contentTone,
      contentStyle,
      postingFrequency,
      preferredPostingTime,
      automationMode,
      isEnabled,
      brandProfile,
      identityProfile,
      automationSetting,
    } = body;

    const existingAccount = await db.account.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    const updatedAccount = await db.account.update({
      where: { id: params.id },
      data: {
        ...(name && { name }),
        ...(platform && { platform }),
        ...(username && { username }),
        ...(niche && { niche }),
        ...(targetAudience && { targetAudience }),
        ...(language && { language }),
        ...(country && { country }),
        ...(contentTone && { contentTone }),
        ...(contentStyle && { contentStyle }),
        ...(postingFrequency && { postingFrequency }),
        ...(preferredPostingTime && { preferredPostingTime }),
        ...(automationMode && { automationMode }),
        ...(isEnabled !== undefined && { isEnabled }),
        ...(brandProfile && {
          brandProfile: {
            upsert: {
              create: brandProfile,
              update: brandProfile,
            },
          },
        }),
        ...(identityProfile && {
          identityProfile: {
            upsert: {
              create: identityProfile,
              update: identityProfile,
            },
          },
        }),
        ...(automationSetting && {
          automationSetting: {
            upsert: {
              create: automationSetting,
              update: automationSetting,
            },
          },
        }),
      },
      include: {
        brandProfile: true,
        identityProfile: true,
        automationSetting: true,
      },
    });

    return NextResponse.json({ account: updatedAccount });
  } catch (error) {
    console.error('Error updating account:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const existingAccount = await db.account.findFirst({
      where: { id: params.id, userId: user.id },
    });

    if (!existingAccount) {
      return NextResponse.json({ error: 'Account not found' }, { status: 404 });
    }

    await db.account.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true, message: 'Account deleted' });
  } catch (error) {
    console.error('Error deleting account:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
