export type VideoJobStatus =
  | 'QUEUED'
  | 'PROCESSING'
  | 'AUDIO_READY'
  | 'PRESENTER_READY'
  | 'LIPSYNC_READY'
  | 'RENDERING'
  | 'COMPLETED'
  | 'FAILED';

export type AspectRatio = '9:16' | '16:9' | '1:1';

export type ExecutionMode = 'LIVE_PROVIDER' | 'INTELLIGENT_SIMULATION_FALLBACK';

export type AssetType =
  | 'AUDIO'
  | 'PRESENTER_VIDEO'
  | 'LIPSYNC_VIDEO'
  | 'BROLL_IMAGE'
  | 'BROLL_VIDEO'
  | 'CAPTION_SRT'
  | 'FINAL_VIDEO';

export interface TTSRequest {
  text: string;
  voiceId: string;
  speakingSpeed?: number;
  language?: string;
  accountId: string;
}

export interface TTSResponse {
  assetUrl: string;
  durationSeconds: number;
  fileSizeBytes: number;
  provider: string;
  mimeType: string;
  executionMode: ExecutionMode;
}

export interface PresenterRequest {
  avatarUrl?: string;
  audioTrackUrl?: string;
  presenterStyle: string;
  videoStyle: string;
  accountId: string;
}

export interface PresenterResponse {
  assetUrl: string;
  durationSeconds: number;
  provider: string;
  mimeType: string;
  executionMode: ExecutionMode;
}

export interface LipSyncRequest {
  presenterVideoUrl: string;
  audioTrackUrl: string;
  accountId: string;
}

export interface LipSyncResponse {
  assetUrl: string;
  durationSeconds: number;
  provider: string;
  jobId: string;
  mimeType: string;
  executionMode: ExecutionMode;
}

export interface VisualScene {
  sceneNumber: number;
  startTime: number;
  endTime: number;
  type: 'PRESENTER' | 'BROLL_OVERLAY' | 'CHART_INFOGRAPHIC';
  promptOrText: string;
  assetUrl?: string;
}

export interface VisualPlan {
  scenes: VisualScene[];
  brollAssets: { url: string; concept: string }[];
}

export interface RenderRequest {
  aspectRatio: AspectRatio;
  lipsyncVideoUrl: string;
  audioTrackUrl: string;
  visualPlan: VisualPlan;
  captionsText: string;
  presetName: string;
  accountId: string;
  brandPrimaryColor?: string;
  captionPosition?: string;
  sceneMode?: 'DYNAMIC_MULTI_SCENE' | 'CLASSIC_AVATAR' | string;
  customBrollUrl?: string;
}

export interface RenderResponse {
  finalVideoUrl: string;
  durationSeconds: number;
  fileSizeBytes: number;
  aspectRatio: AspectRatio;
  mimeType: string;
  executionMode: ExecutionMode;
}

export interface QualityValidationResult {
  isValid: boolean;
  errors: string[];
}
