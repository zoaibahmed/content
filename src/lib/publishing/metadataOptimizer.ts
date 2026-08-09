import { MetadataRequest, MetadataResponse, SocialPlatform } from './types';
import { db } from '@/lib/db';
import { callAIProvider } from '@/lib/ai/provider';

export class MetadataOptimizerService {
  static async generateMetadata(req: MetadataRequest): Promise<MetadataResponse> {
    const account = await db.account.findUnique({
      where: { id: req.accountId },
      include: { contentStrategy: true, automationSetting: true },
    });

    if (!account) throw new Error(`Account ${req.accountId} not found`);

    const platform: SocialPlatform = req.platform || (account.platform as SocialPlatform) || 'Instagram';
    const ideaTitle = req.ideaTitle;
    const strategy = account.contentStrategy;

    const systemPrompt = `You are an expert Social Media Growth & SEO Strategist.
Generate platform-optimized title, description/caption, hashtags, and CTA for ${platform}.
Niche: ${account.niche}
Audience: ${account.targetAudience}
Tone: ${account.contentTone}

Return valid JSON:
{
  "title": "string (catchy platform title)",
  "description": "string (clean caption with line breaks & bullet points)",
  "hashtags": "string (space-separated 5-10 niche hashtags)",
  "ctaLine": "string (clear call to action)"
}`;

    const userPrompt = `Idea Title: "${ideaTitle}"
Script Excerpt: "${req.scriptFullText.slice(0, 300)}..."
Platform Rules: Format specifically for ${platform}. Use clean layout and readable spacing.`;

    const aiRes = await callAIProvider({
      tier: 'CHEAP',
      task: 'Generate Social Publishing Metadata',
      systemPrompt,
      userPrompt,
      accountId: account.id,
      jsonSchema: true,
    });

    let title = ideaTitle;
    let description = `🔥 ${ideaTitle}\n\nHere is a quick breakdown of what you need to know today.\n\n📌 Save this post for later!`;
    let hashtags = `#${account.niche.replace(/\s+/g, '')} #education #growth #viral #trending`;
    let ctaLine = strategy?.ctaStrategy || 'Follow for daily breakdowns & save this post!';

    try {
      const parsed = JSON.parse(aiRes.content);
      if (parsed.title) title = parsed.title;
      if (parsed.description) description = parsed.description;
      if (parsed.hashtags) hashtags = parsed.hashtags;
      if (parsed.ctaLine) ctaLine = parsed.ctaLine;
    } catch (e) {
      // Use defaults
    }

    return {
      title,
      description,
      hashtags,
      ctaLine,
      platform,
    };
  }
}
