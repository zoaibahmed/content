import { ThumbnailRequest, ThumbnailResponse } from './types';
import { db } from '@/lib/db';

export class ThumbnailGeneratorService {
  static async generateThumbnail(req: ThumbnailRequest): Promise<ThumbnailResponse> {
    const account = await db.account.findUnique({
      where: { id: req.accountId },
      include: { brandProfile: true },
    });

    if (!account) {
      throw new Error(`Account ${req.accountId} not found for Thumbnail Generation`);
    }

    const brand = account.brandProfile;
    const visualStyle = brand?.visualStyle || 'Clean Minimalist';
    const primaryColor = brand?.primaryColor || '#0f172a';

    const isFinancial = account.niche.toLowerCase().includes('finance') || account.niche.toLowerCase().includes('stock');

    const fileName = `thumb_${account.id}_${Date.now()}.png`;
    const imageUrl = `/assets/thumbnails/${fileName}`;

    const headlineText = req.headlineText || 'TOP 5 STOCKS TO BUY NOW';
    const brandStyle = isFinancial
      ? 'Financial Infographic & High-Contrast Candlesticks'
      : 'Futuristic Dark Tech & AI Graphic';

    // Store in database
    await db.thumbnail.create({
      data: {
        accountId: account.id,
        contentProjectId: req.contentProjectId || null,
        imageUrl,
        headlineText,
        brandStyle,
        fileSize: 340000,
      },
    });

    return {
      imageUrl,
      headlineText,
      brandStyle,
      fileSizeBytes: 340000,
    };
  }
}
