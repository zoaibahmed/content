'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Video,
  Play,
  CheckCircle2,
  RefreshCw,
  Download,
  Check,
  Sparkles,
  Clapperboard,
  Sliders,
  Wand2,
  UserCheck,
  Zap,
  SlidersHorizontal,
  Maximize2,
  Eye,
  Film,
  Camera,
} from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function VideoStudioPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [activeJob, setActiveJob] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [startingJob, setStartingJob] = useState(false);
  const [approving, setApproving] = useState(false);

  // Aspect Ratio (9:16 Vertical, 16:9 Landscape, 1:1 Square)
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');

  // Avatar Choice
  const [avatarMode, setAvatarMode] = useState<'ORIGINAL_AVATAR' | 'CUSTOM_SCENE'>('ORIGINAL_AVATAR');

  // Custom Avatar Scene AI Assistant
  const [sceneInstruction, setSceneInstruction] = useState<string>(
    'Sitting on a modern studio chair with a wooden table in front, placing both hands comfortably on the table'
  );
  const [customSceneImageUrl, setCustomSceneImageUrl] = useState<string | null>(null);
  const [isGeneratingScene, setIsGeneratingScene] = useState(false);

  const sceneIdeas = [
    { label: '🪑 Studio Desk Pose', prompt: 'Sitting comfortably in a modern studio chair behind a sleek wooden table with both hands resting on the table' },
    { label: '📈 Trading Floor Host', prompt: 'Standing in a high-tech financial trading room with dynamic neon market charts and screens in background' },
    { label: '🎙️ Podcast Studio Setup', prompt: 'Sitting at a warm acoustic podcast studio desk with a broadcast microphone in front and soft studio lighting' },
    { label: '🏢 Executive Boardroom', prompt: 'Sitting in a luxury glass high-rise boardroom with laptop on table overlooking city skyline' },
  ];

  const fetchStudioData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/content');
      const data = await res.json();
      const p = (data.contentProjects || []).find((item: any) => item.id === params.id);

      if (!p) {
        toast.error('Content project not found');
        router.push('/content');
        return;
      }

      setProject(p);

      const jobsRes = await fetch('/api/production/jobs');
      const jobsData = await jobsRes.json();
      const projectJob = (jobsData.jobs || []).find((j: any) => j.contentProjectId === p.id);

      if (projectJob) {
        const singleJobRes = await fetch(`/api/production/jobs/${projectJob.id}`);
        const singleJobData = await singleJobRes.json();
        setActiveJob(singleJobData.job);
        if (singleJobData.job?.aspectRatio) {
          setAspectRatio(singleJobData.job.aspectRatio);
        }
      }
    } catch (error) {
      toast.error('Failed to load Video Studio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudioData();
  }, [params.id]);

  useEffect(() => {
    if (!activeJob || activeJob.status === 'COMPLETED' || activeJob.status === 'FAILED') return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/production/jobs/${activeJob.id}`);
        const data = await res.json();
        setActiveJob(data.job);
        if (data.job?.status === 'COMPLETED') {
          toast.success('Master video rendered successfully!');
        }
      } catch (e) {
        // Ignore polling error
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [activeJob?.id, activeJob?.status]);

  const handleGenerateCustomScene = async (promptOverride?: string) => {
    const promptToUse = promptOverride || sceneInstruction;
    if (!promptToUse.trim()) {
      toast.error('Please enter a description for the scene or pose');
      return;
    }

    setIsGeneratingScene(true);
    try {
      const res = await fetch('/api/ai/avatar-scene-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: promptToUse.trim(),
          accountId: project?.accountId,
          avatarUrl: project?.account?.identityProfile?.avatarUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate custom avatar scene');

      setCustomSceneImageUrl(data.imageUrl);
      toast.success('Posed scene generated! Preview updated.');
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setIsGeneratingScene(false);
    }
  };

  const handleExecuteRender = async () => {
    if (!project?.script) {
      toast.error('Script is required before generating video');
      return;
    }

    setStartingJob(true);
    try {
      const customSceneUrl = (avatarMode === 'CUSTOM_SCENE' && customSceneImageUrl)
        ? customSceneImageUrl
        : null;

      const res = await fetch('/api/production/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentProjectId: project.id,
          aspectRatio,
          presetName: 'Standard Video Preset',
          sceneMode: 'DYNAMIC_MULTI_SCENE',
          customSceneUrl,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start video production job');

      setActiveJob(data.job);
      toast.success('AI Video Production started! Rendering in progress...');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setStartingJob(false);
    }
  };

  const handleApproveVideo = async () => {
    if (!activeJob) return;
    setApproving(true);
    try {
      const res = await fetch(`/api/production/jobs/${activeJob.id}/approve`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to approve video');
      toast.success('Video approved and marked ready for publishing!');
      router.push('/content');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setApproving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader className="h-12 w-1/3" />
        <SkeletonLoader className="h-96 w-full" />
      </div>
    );
  }

  const isCompleted = activeJob?.status === 'COMPLETED';
  const isFailed = activeJob?.status === 'FAILED';
  const isRendering = activeJob && !isCompleted && !isFailed;
  const userRealAvatarUrl = project?.account?.identityProfile?.avatarUrl || '/assets/sample_face.jpg';

  const activePresenterPhoto = (avatarMode === 'CUSTOM_SCENE' && customSceneImageUrl)
    ? customSceneImageUrl
    : userRealAvatarUrl;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Studio Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-white/[0.08]">
        <div className="flex items-center gap-4">
          <Link href="/content">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" /> Back to Projects
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">{project?.title}</h2>
              <Badge variant="purple">Cinema Stage</Badge>
              <Badge variant="success">Engine Ready</Badge>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Presenter: <span className="font-bold text-zinc-800 dark:text-zinc-200">{project?.account?.name}</span> • Voice: <span className="font-bold text-zinc-800 dark:text-zinc-200">Neural Studio Voice</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isCompleted && (
            <Button onClick={handleApproveVideo} variant="primary" size="sm" disabled={approving} className="bg-emerald-600 hover:bg-emerald-500 shadow-md shadow-emerald-600/20">
              <Check className="w-4 h-4" />
              {approving ? 'Approving...' : 'Approve Master Video'}
            </Button>
          )}
          <Button
            onClick={handleExecuteRender}
            variant="gradient"
            size="md"
            disabled={startingJob || isRendering}
            className="gap-2 px-6 shadow-xl shadow-indigo-500/20 font-black"
          >
            <Zap className={`w-4 h-4 fill-white ${startingJob || isRendering ? 'animate-spin' : ''}`} />
            {startingJob || isRendering ? 'Rendering Video...' : '⚡ Render Master Video'}
          </Button>
        </div>
      </div>

      {/* Main Cinema Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Director Controls Deck (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Avatar Likeness & Scene Setup */}
          <Card className="p-6 space-y-6 border-indigo-500/20 dark:border-indigo-500/30">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-600/20">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">Presenter & Stage Director</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">Choose your real photo or generate a custom studio scene</p>
                </div>
              </div>
            </div>

            {/* Avatar Mode Selection */}
            <div className="space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300 block">
                Presenter Likeness:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Mode 1: Real Account Avatar */}
                <button
                  type="button"
                  onClick={() => setAvatarMode('ORIGINAL_AVATAR')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                    avatarMode === 'ORIGINAL_AVATAR'
                      ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 shadow-md ring-2 ring-emerald-500/20'
                      : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50/50 dark:bg-[#161926] hover:border-zinc-300 dark:hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-zinc-300 dark:border-white/[0.1] bg-zinc-200 dark:bg-zinc-800 shrink-0 shadow-sm">
                      <img src={userRealAvatarUrl} alt="Account Avatar" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white">Real Account Photo</h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Direct authentic photo</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% Real Photo (0% AI)
                  </span>
                  {avatarMode === 'ORIGINAL_AVATAR' && (
                    <div className="absolute top-3 right-3 bg-emerald-500 text-white rounded-full p-1 shadow">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>

                {/* Mode 2: Custom Posed Scene */}
                <button
                  type="button"
                  onClick={() => setAvatarMode('CUSTOM_SCENE')}
                  className={`p-4 rounded-2xl border-2 text-left transition-all relative flex flex-col justify-between ${
                    avatarMode === 'CUSTOM_SCENE'
                      ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 shadow-md ring-2 ring-indigo-500/20'
                      : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50/50 dark:bg-[#161926] hover:border-zinc-300 dark:hover:border-white/[0.15]'
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                      <Wand2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white">Custom Posed Studio</h4>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400">Sitting at desk, podcast mic, etc.</p>
                    </div>
                  </div>
                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" /> FLUX Realism Engine
                  </span>
                  {avatarMode === 'CUSTOM_SCENE' && (
                    <div className="absolute top-3 right-3 bg-indigo-600 text-white rounded-full p-1 shadow">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </button>
              </div>
            </div>

            {/* Custom Scene AI Director Prompt */}
            {avatarMode === 'CUSTOM_SCENE' && (
              <div className="p-5 bg-zinc-50/80 dark:bg-[#161926] border border-indigo-500/30 rounded-2xl space-y-4 text-xs">
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/[0.08] pb-2.5">
                  <h4 className="font-extrabold text-xs text-zinc-900 dark:text-white flex items-center gap-1.5">
                    <Wand2 className="w-4 h-4 text-indigo-500" />
                    Direct the Scene (Stance, Desk, Lighting, Room):
                  </h4>
                  <Badge variant="purple">FLUX Realism</Badge>
                </div>

                <div className="space-y-3">
                  <textarea
                    value={sceneInstruction}
                    onChange={(e) => setSceneInstruction(e.target.value)}
                    rows={3}
                    className="w-full text-xs p-3.5 rounded-xl border border-zinc-200 dark:border-white/[0.08] focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-[#13151f] text-zinc-900 dark:text-white leading-relaxed placeholder:text-zinc-400 dark:placeholder:text-zinc-500 shadow-xs"
                    placeholder="e.g. Sitting on chair behind wooden table placing hands comfortably on desk..."
                  />

                  {/* Suggestion Chips */}
                  <div className="flex flex-wrap gap-2">
                    {sceneIdeas.map((idea, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setSceneInstruction(idea.prompt);
                          handleGenerateCustomScene(idea.prompt);
                        }}
                        className="text-[11px] px-3 py-1 bg-white dark:bg-[#13151f] hover:bg-indigo-50 dark:hover:bg-indigo-950/60 border border-zinc-200 dark:border-white/[0.08] rounded-xl text-zinc-700 dark:text-zinc-300 font-semibold transition-colors shadow-2xs"
                      >
                        {idea.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <Button
                      type="button"
                      onClick={() => handleGenerateCustomScene()}
                      disabled={isGeneratingScene}
                      variant="primary"
                      size="sm"
                      className="gap-1.5 shadow"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${isGeneratingScene ? 'animate-spin' : ''}`} />
                      {isGeneratingScene ? 'Generating Real Scene...' : '✨ Generate Scene Photo'}
                    </Button>
                    {customSceneImageUrl && (
                      <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Scene Active in Stage
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Active Presenter Photo Confirmation */}
            <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200/50 dark:border-indigo-800/40 rounded-2xl flex items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="w-14 h-16 rounded-xl overflow-hidden border-2 border-indigo-500 shadow-sm shrink-0 bg-zinc-900">
                  <img src={activePresenterPhoto} alt="Presenter" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h5 className="font-extrabold text-zinc-900 dark:text-white text-xs">
                    {avatarMode === 'ORIGINAL_AVATAR' ? 'Original Account Likeness Active' : 'Custom Generated Scene Active'}
                  </h5>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                    Synchronized lip opening/closing, eyelid blinks, and dynamic cuts enabled.
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-extrabold text-[10px] rounded-full shrink-0 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Active Host
              </span>
            </div>
          </Card>

          {/* Card 2: Aspect Ratio & Video Specs */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-500" />
                Video Format & Aspect Ratio
              </h3>
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">{aspectRatio}</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                { id: '9:16', label: '9:16 Vertical', sub: 'TikTok, Reels, Shorts', icon: '📱' },
                { id: '16:9', label: '16:9 Landscape', sub: 'YouTube, Desktop', icon: '💻' },
                { id: '1:1', label: '1:1 Square', sub: 'Instagram Feed', icon: '⏹️' },
              ].map((ratio) => (
                <button
                  key={ratio.id}
                  type="button"
                  onClick={() => setAspectRatio(ratio.id as any)}
                  className={`p-3.5 rounded-2xl border text-center transition-all ${
                    aspectRatio === ratio.id
                      ? 'border-indigo-600 bg-indigo-600 text-white font-extrabold shadow-lg shadow-indigo-600/30'
                      : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50/50 dark:bg-[#161926] text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-white/[0.15]'
                  }`}
                >
                  <span className="text-base block mb-0.5">{ratio.icon}</span>
                  <span className="block text-xs font-black">{ratio.label}</span>
                  <span className={`text-[10px] block mt-0.5 ${aspectRatio === ratio.id ? 'text-indigo-100' : 'text-zinc-400 dark:text-zinc-500'}`}>
                    {ratio.sub}
                  </span>
                </button>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Column: Cinema Stage Preview (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <div>
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white flex items-center gap-1.5">
                  <Play className="w-4 h-4 text-indigo-500" />
                  Cinema Stage Preview ({aspectRatio})
                </h3>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">High-definition 1080p master video</p>
              </div>

              {isCompleted && (
                <a
                  href={activeJob?.assets?.find((a: any) => a.type === 'FINAL_VIDEO')?.url || '#'}
                  download
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="outline" size="sm" className="text-xs gap-1.5 font-bold">
                    <Download className="w-3.5 h-3.5" /> Download MP4
                  </Button>
                </a>
              )}
            </div>

            {/* Smartphone / Cinema Bezel Frame */}
            <div className="flex justify-center bg-black rounded-3xl p-4 overflow-hidden min-h-[440px] items-center relative border border-zinc-800 shadow-2xl">
              {isCompleted ? (
                <div className="flex flex-col items-center space-y-3 w-full">
                  {(() => {
                    const finalAsset = activeJob?.assets?.find((a: any) => a.type === 'FINAL_VIDEO');
                    const videoUrl = finalAsset?.url;
                    return videoUrl ? (
                      <div className="w-full max-w-xs mx-auto">
                        <video
                          key={videoUrl}
                          controls
                          autoPlay={false}
                          className="w-full rounded-2xl shadow-2xl border border-zinc-800"
                          style={{ aspectRatio: aspectRatio === '9:16' ? '9/16' : aspectRatio === '16:9' ? '16/9' : '1/1', background: '#000' }}
                        >
                          <source src={videoUrl} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                        <p className="text-[11px] text-zinc-400 font-mono text-center mt-3">
                          {aspectRatio} • {finalAsset?.duration?.toFixed(0)}s • 1080p Master MP4
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-400">Video rendered. Fetching preview...</p>
                    );
                  })()}
                </div>
              ) : isRendering ? (
                <div className="text-center space-y-4 text-white p-6">
                  <div className="w-14 h-14 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto shadow-lg shadow-indigo-500/25" />
                  <div className="space-y-1">
                    <h4 className="font-extrabold text-sm">Rendering Master Video...</h4>
                    <p className="text-xs text-zinc-400 max-w-xs">
                      Stage: <span className="text-indigo-400 font-bold uppercase">{activeJob?.stage || 'RENDERING'}</span>
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Animating speech lips, eyelid blinking, and compositing animated scenes...
                    </p>
                  </div>
                </div>
              ) : (
                <div className="text-center space-y-3 text-zinc-500 p-8">
                  <div className="w-16 h-16 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-600 shadow-inner">
                    <Clapperboard className="w-8 h-8" />
                  </div>
                  <p className="text-xs font-bold text-zinc-400 max-w-xs leading-relaxed">
                    Click <strong>"Render Master Video"</strong> to generate your speech-synchronized video!
                  </p>
                </div>
              )}
            </div>

            {/* Glowing Action Button */}
            <Button
              onClick={handleExecuteRender}
              disabled={startingJob || isRendering}
              variant="gradient"
              size="lg"
              className="w-full justify-center py-3.5 font-black text-xs gap-2 shadow-xl shadow-indigo-500/25"
            >
              <Zap className={`w-4 h-4 fill-white ${startingJob || isRendering ? 'animate-spin' : ''}`} />
              {startingJob || isRendering ? 'Production in Progress...' : '⚡ Render Master Video Now'}
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}
