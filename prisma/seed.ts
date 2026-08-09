import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Phase 5 database...');

  // Clean existing data
  await prisma.deadLetterJob.deleteMany();
  await prisma.systemErrorLog.deleteMany();
  await prisma.contentReviewGate.deleteMany();
  await prisma.performanceInsight.deleteMany();
  await prisma.accountAnalytics.deleteMany();
  await prisma.contentAnalytics.deleteMany();
  await prisma.publicationRecord.deleteMany();
  await prisma.publishingMetadata.deleteMany();
  await prisma.thumbnail.deleteMany();
  await prisma.videoJobLog.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.videoJob.deleteMany();
  await prisma.videoPreset.deleteMany();
  await prisma.aIRequestLog.deleteMany();
  await prisma.scriptVersion.deleteMany();
  await prisma.script.deleteMany();
  await prisma.hookEvaluation.deleteMany();
  await prisma.hook.deleteMany();
  await prisma.ideaEvaluation.deleteMany();
  await prisma.researchItem.deleteMany();
  await prisma.contentPillar.deleteMany();
  await prisma.contentStrategy.deleteMany();
  await prisma.contentProject.deleteMany();
  await prisma.idea.deleteMany();
  await prisma.automationSetting.deleteMany();
  await prisma.identityProfile.deleteMany();
  await prisma.brandProfile.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();
  await prisma.systemSetting.deleteMany();

  // 1. Create Admin User
  const passwordHash = await bcrypt.hash('password123', 10);
  const user = await prisma.user.create({
    data: {
      email: 'admin@contentauto.com',
      name: 'Platform Administrator',
      passwordHash: passwordHash,
    },
  });

  // 2. Account 1: Stock Market Institute
  const account1 = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'Stock Market Institute',
      platform: 'Instagram',
      username: '@stockinstitute',
      niche: 'Finance & Stock Market',
      targetAudience: 'Retail Investors & Beginners',
      language: 'English',
      country: 'United States',
      contentTone: 'Professional & Authoritative',
      contentStyle: 'Educational Breakdown',
      postingFrequency: 'Daily (7x/week)',
      preferredPostingTime: '09:00 AM EST',
      automationMode: 'REVIEW',
      isEnabled: true,
      brandProfile: {
        create: {
          logoUrl: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=150',
          primaryColor: '#0f172a',
          secondaryColor: '#334155',
          fonts: 'Inter, sans-serif',
          visualStyle: 'Financial charts, high-contrast infographics, clean typography',
        },
      },
      identityProfile: {
        create: {
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
          voiceId: 'en-US-Neural2-F',
          videoStyle: 'Talking Head with Market Charts Overlay',
        },
      },
      automationSetting: {
        create: {
          preferredDuration: '45-60 seconds',
          defaultFormat: 'Educational',
          language: 'English',
          tone: 'Informative',
          ctaStyle: 'Save this reel & follow @stockinstitute for daily analysis',
          captionStyle: 'Summary points + breakdown + disclaimer',
          hashtagStrategy: '#stocks #investing #finance #stockmarket #wealth',
          postingFrequency: 'Daily',
          approvalMode: 'Manual Review Required',
        },
      },
      contentStrategy: {
        create: {
          focusTopics: 'Dividend Growth, Stock Analysis, Fed Rate Impacts, Macro Economics',
          avoidTopics: 'Penny stocks, crypto memes, unverified rumors',
          audiencePainPoints: 'Fear of losing money in stock market downturns',
          ctaStrategy: 'Save reel and check link in bio for full stock list',
          recommendedFrequency: 'Daily',
        },
      },
      contentPillars: {
        create: [
          { name: 'Stock Analysis', description: 'Deep dive breakdown into high dividend and growth stocks.' },
          { name: 'Macro Economics', description: 'Impact of inflation, Fed rate cuts, and GDP trends.' },
          { name: 'Beginner Mistakes', description: 'Avoiding emotional trading and risk management errors.' },
        ],
      },
      videoPresets: {
        create: [
          {
            name: 'Stock Market Financial Breakdown (9:16)',
            aspectRatio: '9:16',
            presenterStyle: 'Talking Head',
            brollStyle: 'Financial Chart Overlay',
            captionPosition: 'Bottom Center',
            captionFontSize: 'Medium (24px)',
            captionColor: '#ffffff',
          },
        ],
      },
    },
  });

  // 3. Account 2: AI Influencer
  const account2 = await prisma.account.create({
    data: {
      userId: user.id,
      name: 'AI Influencer',
      platform: 'YouTube',
      username: '@ai_future_now',
      niche: 'AI & Future Technology',
      targetAudience: 'Tech Enthusiasts, Developers, Creators',
      language: 'English',
      country: 'United States',
      contentTone: 'Energetic & Visionary',
      contentStyle: 'Short Tech News & Tutorials',
      postingFrequency: '3x per week',
      preferredPostingTime: '02:00 PM EST',
      automationMode: 'AUTO',
      isEnabled: true,
      brandProfile: {
        create: {
          logoUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150',
          primaryColor: '#18181b',
          secondaryColor: '#52525b',
          fonts: 'Roboto, sans-serif',
          visualStyle: 'Futuristic, clean dark mode aesthetic',
        },
      },
      identityProfile: {
        create: {
          avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
          voiceId: 'en-US-Journey-D',
          videoStyle: 'AI Avatar + B-Roll Motion Graphics',
        },
      },
      automationSetting: {
        create: {
          preferredDuration: '30-45 seconds',
          defaultFormat: 'AI Avatar',
          language: 'English',
          tone: 'Visionary',
          ctaStyle: 'Subscribe for daily AI breakthroughs',
          captionStyle: 'Bullet points with direct links to tools',
          hashtagStrategy: '#ai #technology #artificialintelligence #futuretech',
          postingFrequency: '3x per week',
          approvalMode: 'Auto Publish',
        },
      },
      contentStrategy: {
        create: {
          focusTopics: 'AI Video Generators, LLM Prompt Engineering, AI Coding Tools',
          avoidTopics: 'General non-tech fluff',
          audiencePainPoints: 'Overwhelmed by how fast AI tools are releasing',
          ctaStrategy: 'Subscribe to channel for weekly AI tool testing',
          recommendedFrequency: '3x per week',
        },
      },
      contentPillars: {
        create: [
          { name: 'AI Tools Showcase', description: 'Hands-on review of new generative AI apps.' },
          { name: 'AI Coding Tutorials', description: 'Building full stack apps with AI prompts.' },
          { name: 'Industry AI News', description: 'Breakthrough announcements from OpenAI, Google, Anthropic.' },
        ],
      },
      videoPresets: {
        create: [
          {
            name: 'AI Influencer Avatar Showcase (9:16)',
            aspectRatio: '9:16',
            presenterStyle: 'AI Avatar',
            brollStyle: 'Tech Motion Graphics B-Roll',
            captionPosition: 'Bottom Center',
            captionFontSize: 'Large (28px)',
            captionColor: '#38bdf8',
          },
        ],
      },
    },
  });

  // 4. Research Items
  await prisma.researchItem.createMany({
    data: [
      {
        accountId: account1.id,
        topic: 'Top 5 High-Yield Dividend Stocks for Q4 2026',
        summary: 'Search interest for dividend growth stocks up +48% year-over-year.',
        source: 'Google Search Trends API',
        relevance: 0.96,
        trendScore: 92,
        audienceInterest: 'Viral High',
        contentOpportunity: '60-second video breakdown of cash flow solid dividend stocks.',
      },
    ],
  });

  // 5. Idea & Evaluation
  const idea1 = await prisma.idea.create({
    data: {
      userId: user.id,
      accountId: account1.id,
      title: 'Top 5 High-Yield Dividend Stocks for Q4 2026',
      description: 'Breakdown of dividend growth stocks with strong cash flow and payout history.',
      category: 'Stock Analysis',
      status: 'APPROVED',
      score: 92,
    },
  });

  // 6. Content Project with Script
  const project1 = await prisma.contentProject.create({
    data: {
      userId: user.id,
      accountId: account1.id,
      ideaId: idea1.id,
      title: 'Top 5 High-Yield Dividend Stocks for Q4 2026',
      contentType: 'Talking Head',
      status: 'APPROVED',
      scheduledDate: new Date(Date.now() + 86400000 * 2),
    },
  });

  // 7. Hooks & Script
  const hook1 = await prisma.hook.create({
    data: {
      ideaId: idea1.id,
      contentProjectId: project1.id,
      text: 'If you are losing money to inflation, these 5 dividend stocks pay you passive cash every month.',
      style: 'Problem',
      score: 94,
      reason: 'Direct pattern interrupt addressing loss of purchasing power.',
      isSelected: true,
    },
  });

  await prisma.script.create({
    data: {
      contentProjectId: project1.id,
      ideaId: idea1.id,
      accountId: account1.id,
      title: 'Top 5 High-Yield Dividend Stocks for Q4 2026',
      hookText: hook1.text,
      introText: 'Welcome back to Stock Market Institute. Today we are breaking down 5 high-yield dividend stocks for Q4.',
      mainValueText: 'First, check out company cash flow and payout ratio safety. Second, look for continuous 10-year dividend increase history.',
      examplesText: 'For instance, Company A has increased its dividend every single year for 25 consecutive years.',
      ctaText: 'Save this reel right now and follow @stockinstitute for daily market breakdowns.',
      fullText: `${hook1.text}\n\nWelcome back to Stock Market Institute. Today we are breaking down 5 high-yield dividend stocks for Q4.\n\nFirst, check out company cash flow and payout ratio safety. Second, look for continuous 10-year dividend increase history.\n\nFor instance, Company A has increased its dividend every single year for 25 consecutive years.\n\nSave this reel right now and follow @stockinstitute for daily market breakdowns.`,
      formatRecommendation: 'Talking Head',
      formatReason: 'Talking head format delivers high personal authority and trust for financial topics.',
      targetDuration: '60 sec',
      wordCount: 125,
      currentVersion: 1,
    },
  });

  // 8. Phase 4 Data: Thumbnail & Publishing Metadata
  await prisma.thumbnail.create({
    data: {
      accountId: account1.id,
      contentProjectId: project1.id,
      imageUrl: `/assets/thumbnails/thumb_${account1.id}_init.png`,
      headlineText: 'TOP 5 DIVIDEND STOCKS Q4',
      brandStyle: 'Financial Infographic & High-Contrast Candlesticks',
      fileSize: 340000,
    },
  });

  await prisma.publishingMetadata.create({
    data: {
      accountId: account1.id,
      contentProjectId: project1.id,
      platform: 'Instagram',
      title: 'Top 5 High-Yield Dividend Stocks for Q4 2026',
      description: '🔥 Top 5 Dividend Growth Stocks to protect your cash flow against inflation!\n\n1. Check cash flow safety\n2. Verify 10-year payout history\n3. Diversify across sectors\n\n📌 Save this reel & follow @stockinstitute for daily market updates!',
      hashtags: '#stocks #dividend #investing #finance #stockmarket #wealth',
      ctaLine: 'Save this reel & follow @stockinstitute for daily market breakdowns',
    },
  });

  await prisma.publicationRecord.create({
    data: {
      accountId: account1.id,
      contentProjectId: project1.id,
      platform: 'Instagram',
      externalPostId: `ig_post_${project1.id}`,
      postUrl: `https://www.instagram.com/p/ig_post_${project1.id}`,
      status: 'PUBLISHED',
      executionMode: 'SIMULATION_PUBLISHING',
      publishedAt: new Date(Date.now() - 3600000 * 5),
    },
  });

  // 9. Analytics Records
  await prisma.contentAnalytics.create({
    data: {
      accountId: account1.id,
      contentProjectId: project1.id,
      platform: 'Instagram',
      views: 18450,
      likes: 1420,
      comments: 280,
      shares: 340,
      saves: 680,
      reach: 24500,
      engagementRate: 14.74,
      ctr: 2.85,
      watchTimeSeconds: 48.2,
      followersGained: 78,
      executionMode: 'SIMULATION_ANALYTICS',
    },
  });

  await prisma.accountAnalytics.create({
    data: {
      accountId: account1.id,
      totalViews: 142500,
      totalEngagement: 12.4,
      totalFollowers: 12400,
      averageWatchTime: 44.5,
      bestPostingHour: '09:00 AM EST',
      topPerformingTopic: 'Stock Analysis & Dividend Breakdowns',
      executionMode: 'SIMULATION_ANALYTICS',
    },
  });

  // 10. Performance Insights (AI Learning Feedback Rules)
  await prisma.performanceInsight.createMany({
    data: [
      {
        accountId: account1.id,
        insightType: 'HOOK_STYLE',
        recommendation: 'Problem & Inflation warning hooks generate +34% higher save rates.',
        confidenceScore: 92,
        impactMultiplier: 1.34,
        appliedToNextIdea: true,
      },
      {
        accountId: account1.id,
        insightType: 'FORMAT',
        recommendation: 'Talking Head with financial chart overlays achieves maximum authority.',
        confidenceScore: 89,
        impactMultiplier: 1.25,
        appliedToNextIdea: true,
      },
    ],
  });

  // 11. Phase 5 Seed Data: Review Gates & Telemetry
  await prisma.contentReviewGate.createMany({
    data: [
      {
        accountId: account1.id,
        contentProjectId: project1.id,
        stage: 'IDEA',
        status: 'APPROVED',
        comments: 'Approved high-score dividend analysis topic',
        reviewedBy: 'Human Admin Reviewer',
        reviewedAt: new Date(Date.now() - 3600000 * 24),
      },
      {
        accountId: account1.id,
        contentProjectId: project1.id,
        stage: 'SCRIPT',
        status: 'APPROVED',
        comments: 'Spoken script structure verified for financial compliance',
        reviewedBy: 'Human Admin Reviewer',
        reviewedAt: new Date(Date.now() - 3600000 * 12),
      },
    ],
  });

  console.log('Phase 5 database seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
