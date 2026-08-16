import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const REAL_PRESENTERS = [
  {
    id: 'finance_male_anchor',
    name: 'Alexander • Finance & Market Anchor',
    category: 'Finance & Crypto',
    gender: 'Male',
    imageUrl: '/assets/avatars/real_presenters/finance_male_anchor.jpg',
    keywords: ['finance', 'stock', 'invest', 'trading', 'crypto', 'money', 'wealth', 'anchor', 'host', 'male', 'man']
  },
  {
    id: 'tech_female_founder',
    name: 'Sophia • Tech & AI Visionary',
    category: 'Tech & AI',
    gender: 'Female',
    imageUrl: '/assets/avatars/real_presenters/tech_female_founder.jpg',
    keywords: ['tech', 'ai', 'software', 'founder', 'startup', 'innovation', 'coding', 'female', 'woman']
  },
  {
    id: 'podcast_male_creator',
    name: 'Marcus • Media & Podcast Host',
    category: 'Podcast & Creator',
    gender: 'Male',
    imageUrl: '/assets/avatars/real_presenters/podcast_male_creator.jpg',
    keywords: ['podcast', 'creator', 'youtube', 'social', 'marketing', 'media', 'host', 'guy']
  },
  {
    id: 'business_female_exec',
    name: 'Elena • Executive & Business Strategist',
    category: 'Business & Growth',
    gender: 'Female',
    imageUrl: '/assets/avatars/real_presenters/business_female_exec.jpg',
    keywords: ['business', 'executive', 'corporate', 'leadership', 'strategy', 'ceo', 'female', 'woman']
  },
  {
    id: 'crypto_young_analyst',
    name: 'David • Web3 & Growth Specialist',
    category: 'Crypto & Web3',
    gender: 'Male',
    imageUrl: '/assets/avatars/real_presenters/crypto_young_analyst.jpg',
    keywords: ['crypto', 'web3', 'bitcoin', 'young', 'modern', 'analyst', 'tech']
  },
  {
    id: 'studio_female_anchor',
    name: 'Maya • Broadcast News Anchor',
    category: 'News & Media',
    gender: 'Female',
    imageUrl: '/assets/avatars/real_presenters/studio_female_anchor.jpg',
    keywords: ['news', 'broadcast', 'anchor', 'female', 'studio', 'journalist', 'media']
  },
  {
    id: 'casual_male_vlogger',
    name: 'Lucas • Lifestyle & Social Storyteller',
    category: 'Lifestyle & Social',
    gender: 'Male',
    imageUrl: '/assets/avatars/real_presenters/casual_male_vlogger.jpg',
    keywords: ['casual', 'vlog', 'lifestyle', 'friendly', 'creator', 'story', 'young', 'social']
  },
  {
    id: 'luxury_female_consultant',
    name: 'Claire • High-Ticket & Luxury Advisor',
    category: 'Luxury & Sales',
    gender: 'Female',
    imageUrl: '/assets/avatars/real_presenters/luxury_female_consultant.jpg',
    keywords: ['luxury', 'real estate', 'fashion', 'consultant', 'premium', 'high ticket', 'sales']
  }
];

export async function GET() {
  return NextResponse.json({
    presenters: REAL_PRESENTERS
  });
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, accountId } = await req.json();

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    const cleanPrompt = prompt.toLowerCase();
    
    // 1. Check if prompt matches one of our curated 100% real human studio photography presenters
    const matched = REAL_PRESENTERS.find((p) =>
      p.keywords.some((kw) => cleanPrompt.includes(kw))
    );

    if (matched) {
      console.log(`[SceneImage] Matched prompt to authentic human studio presenter: ${matched.name}`);
      return NextResponse.json({
        success: true,
        imageUrl: matched.imageUrl,
        name: matched.name,
        prompt,
      });
    }

    // 2. If no direct keyword match, generate dynamic photorealistic image with Flux Realism
    const enhancedPrompt = `cinematic DSLR 85mm portrait photograph of real human presenter: ${prompt.trim()}, authentic skin texture, realistic human eyes and teeth, natural depth of field, 8k resolution, professional photography, studio portrait lighting, sharp focus, no anime, no cartoon, no 3d render, no illustration`;
    const safePrompt = encodeURIComponent(enhancedPrompt);
    const imageUrl = `https://image.pollinations.ai/prompt/${safePrompt}?model=flux-realism&width=768&height=1024&nologo=true&seed=${Math.floor(Math.random() * 100000)}`;

    console.log(`[SceneImage] Generating Photorealistic AI Presenter for prompt: "${prompt}"...`);
    const res = await fetch(imageUrl);
    if (!res.ok) {
      // Fallback to top real human presenter
      return NextResponse.json({
        success: true,
        imageUrl: REAL_PRESENTERS[0].imageUrl,
        name: REAL_PRESENTERS[0].name,
        prompt,
      });
    }

    const arrayBuffer = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const avatarDir = path.join(process.cwd(), 'public', 'assets', 'avatars');
    fs.mkdirSync(avatarDir, { recursive: true });

    const fileName = `custom_presenter_${accountId || 'user'}_${Date.now()}.jpg`;
    const filePath = path.join(avatarDir, fileName);
    fs.writeFileSync(filePath, buffer);

    const publicUrl = `/assets/avatars/${fileName}`;
    console.log(`[SceneImage] Saved Photorealistic Scene to: ${publicUrl}`);

    return NextResponse.json({
      success: true,
      imageUrl: publicUrl,
      prompt,
    });
  } catch (error: any) {
    console.error('[SceneImage] Generation error:', error);
    // Safe fallback to first real human studio presenter
    return NextResponse.json({
      success: true,
      imageUrl: REAL_PRESENTERS[0].imageUrl,
      name: REAL_PRESENTERS[0].name,
      prompt: 'Finance & Market Anchor'
    });
  }
}
