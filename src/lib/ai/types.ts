export type AIModelTier = 'CHEAP' | 'STRONG';

export interface AIProviderConfig {
  providerName: string;
  cheapModel: string;
  strongModel: string;
  apiKey?: string;
}

export interface ResearchResult {
  topic: string;
  summary: string;
  source: string;
  relevance: number;
  trendScore: number;
  audienceInterest: string;
  contentOpportunity: string;
}

export interface GeneratedIdeaPayload {
  title: string;
  description: string;
  category: string;
  targetAudience: string;
  contentAngle: string;
  whyItCouldPerform: string;
  suggestedFormat: string;
  suggestedHookDirection: string;
  timeliness: string;
}

export type GeneratedIdeaResult = GeneratedIdeaPayload;

export interface IdeaEvaluationResult {
  overallScore: number;
  audienceFit: number;
  timeliness: number;
  hookPotential: number;
  novelty: number;
  productionDifficulty: number;
  reasoning: string;
  strengths: string[];
  weaknesses: string[];
  recommendation: string;
  attemptNumber: number;
}

export interface GeneratedHookResult {
  text: string;
  style: 'Curiosity' | 'Contrarian' | 'Problem' | 'Question' | 'Bold Claim' | 'Story' | 'List' | 'Urgency';
  score: number;
  reason: string;
  attention: number;
  clarity: number;
  curiosity: number;
  relevance: number;
  speakingQuality: number;
}

export interface ScriptPayload {
  title: string;
  hookText: string;
  introText: string;
  mainValueText: string;
  examplesText: string;
  ctaText: string;
  fullText: string;
  formatRecommendation: string;
  formatReason: string;
  targetDuration: string;
  wordCount: number;
}

export interface AccountAIContext {
  id: string;
  name: string;
  platform: string;
  username: string;
  niche: string;
  targetAudience: string;
  language: string;
  country: string;
  contentTone: string;
  contentStyle: string;
  postingFrequency: string;
  automationMode: string;
  focusTopics?: string;
  avoidTopics?: string;
  brandProfile?: {
    primaryColor?: string;
    fonts?: string;
    visualStyle?: string;
  } | null;
  automationSetting?: {
    preferredDuration?: string;
    defaultFormat?: string;
    ctaStyle?: string;
    captionStyle?: string;
    hashtagStrategy?: string;
  } | null;
  contentStrategy?: {
    focusTopics?: string;
    avoidTopics?: string;
    audiencePainPoints?: string;
    ctaStrategy?: string;
  } | null;
  contentPillars?: { name: string; description: string }[];
}
