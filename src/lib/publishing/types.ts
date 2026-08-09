export type SocialPlatform =
  | 'Instagram'
  | 'YouTube'
  | 'TikTok'
  | 'Facebook'
  | 'LinkedIn'
  | 'Twitter';

export type PublishingStatus = 'QUEUED' | 'PUBLISHING' | 'PUBLISHED' | 'FAILED';

export type PublishingExecutionMode = 'LIVE_PUBLISHING' | 'SIMULATION_PUBLISHING';

export type AnalyticsExecutionMode = 'LIVE_ANALYTICS' | 'SIMULATION_ANALYTICS';

export interface ThumbnailRequest {
  accountId: string;
  contentProjectId?: string;
  headlineText: string;
  subheadText?: string;
}

export interface ThumbnailResponse {
  imageUrl: string;
  headlineText: string;
  brandStyle: string;
  fileSizeBytes: number;
}

export interface MetadataRequest {
  accountId: string;
  ideaTitle: string;
  scriptFullText: string;
  platform?: SocialPlatform;
}

export interface MetadataResponse {
  title: string;
  description: string;
  hashtags: string;
  ctaLine: string;
  platform: SocialPlatform;
}

export interface PublishRequest {
  contentProjectId: string;
  accountId: string;
  platform: SocialPlatform;
  scheduledFor?: Date;
}

export interface PublishResponse {
  publicationId: string;
  externalPostId?: string;
  postUrl?: string;
  status: PublishingStatus;
  executionMode: PublishingExecutionMode;
  publishedAt?: Date;
  scheduledFor?: Date;
}

export interface ContentAnalyticsMetrics {
  views: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  reach: number;
  engagementRate: number;
  ctr: number;
  watchTimeSeconds: number;
  followersGained: number;
  executionMode: AnalyticsExecutionMode;
}

export interface PerformanceInsightRule {
  insightType: 'TOPIC' | 'HOOK_STYLE' | 'FORMAT' | 'DURATION' | 'POSTING_TIME' | 'PILLAR';
  recommendation: string;
  confidenceScore: number;
  impactMultiplier: number;
}
