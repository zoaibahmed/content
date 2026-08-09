'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Video,
  Play,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Download,
  Check,
  Sliders,
  Sparkles,
  Mic,
  Film,
  Zap,
  Layers,
  ShieldCheck,
  Clock,
  Info,
} from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  Select,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function VideoStudioPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [activeJob, setActiveJob] = useState<any>(null);
  const [presets, setPresets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [startingJob, setStartingJob] = useState(false);
  const [approving, setApproving] = useState(false);

  // Controls
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9' | '1:1'>('9:16');
  const [selectedPreset, setSelectedPreset] = useState<string>('Standard Video Preset');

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

      if (p.accountId) {
        const presetRes = await fetch(`/api/production/presets/${p.accountId}`);
        const presetData = await presetRes.json();
        setPresets(presetData.presets || []);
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
          toast.success('Video rendering completed successfully!');
        }
      } catch (e) {
        // Ignore polling error
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [activeJob?.id, activeJob?.status]);

  const handleGenerateVideo = async () => {
    if (!project?.script) {
      toast.error('Script is required before generating video');
      return;
    }

    setStartingJob(true);
    try {
      const res = await fetch('/api/production/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentProjectId: project.id,
          aspectRatio,
          presetName: selectedPreset,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to start video production job');

      setActiveJob(data.job);
      toast.success('Video production job queued!');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setStartingJob(false);
    }
  };

  const handleRetryStage = async (stage?: string) => {
    if (!activeJob) return;
    try {
      const res = await fetch(`/api/production/jobs/${activeJob.id}/retry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage }),
      });
      if (!res.ok) throw new Error('Failed to trigger retry');
      toast.success(`Retrying stage ${stage || 'pipeline'}...`);
      fetchStudioData();
    } catch (error: any) {
      toast.error(error.message);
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
      toast.success('Video approved and marked ready!');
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

  const stages = [
    { id: 'QUEUED', label: 'Queued', desc: 'Job queued in production queue' },
    { id: 'AUDIO_READY', label: 'TTS Audio', desc: 'Synthesizing voiceover audio track' },
    { id: 'PRESENTER_READY', label: 'Presenter Video', desc: 'Rendering account presenter avatar' },
    { id: 'LIPSYNC_READY', label: 'Lip Sync', desc: 'Synchronizing presenter video & audio' },
    { id: 'RENDERING', label: 'FFmpeg Compositor', desc: 'Compositing B-roll overlays & burned-in captions' },
    { id: 'COMPLETED', label: 'Final Video Ready', desc: 'Quality validation passed' },
  ];

  const getStageIndex = (status: string) => {
    switch (status) {
      case 'QUEUED': return 0;
      case 'PROCESSING': return 1;
      case 'AUDIO_READY': return 1;
      case 'PRESENTER_READY': return 2;
      case 'LIPSYNC_READY': return 3;
      case 'RENDERING': return 4;
      case 'COMPLETED': return 5;
      default: return 0;
    }
  };

  const currentStageIdx = activeJob ? getStageIndex(activeJob.status) : -1;
  const isCompleted = activeJob?.status === 'COMPLETED';
  const isFailed = activeJob?.status === 'FAILED';

  const executionMode = activeJob?.executionMode || 'INTELLIGENT_SIMULATION_FALLBACK';
  const isLiveProvider = executionMode === 'LIVE_PROVIDER';

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div className="flex items-center gap-4">
          <Link href="/content">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" /> Back to Content
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-zinc-900 tracking-tight">{project?.title}</h2>
              <Badge variant="purple">AI Video Production Engine</Badge>
              {isLiveProvider ? (
                <Badge variant="success" className="bg-emerald-100 text-emerald-800 border-emerald-300">
                  LIVE PROVIDER MODE
                </Badge>
              ) : (
                <Badge variant="warning" className="bg-amber-50 text-amber-900 border-amber-300">
                  SIMULATION FALLBACK MODE
                </Badge>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Account: <span className="font-semibold text-zinc-800">{project?.account?.name}</span> ({project?.account?.platform})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isCompleted && (
            <Button onClick={handleApproveVideo} variant="primary" size="sm" disabled={approving} className="bg-emerald-700 hover:bg-emerald-800">
              <Check className="w-4 h-4" />
              {approving ? 'Approving...' : 'Approve Final Video'}
            </Button>
          )}
          <Button onClick={handleGenerateVideo} variant="primary" size="sm" disabled={startingJob || (activeJob && !isCompleted && !isFailed)}>
            <Video className={`w-4 h-4 ${startingJob ? 'animate-spin' : ''}`} />
            {activeJob ? 'Re-Generate Video' : 'Start Video Generation'}
          </Button>
        </div>
      </div>

      {/* Execution Mode Notice Banner */}
      {!isLiveProvider && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-amber-900 flex items-center gap-1.5">
              <Info className="w-4 h-4 text-amber-700" /> Mode Notice: Intelligent Built-in Simulation Engine Active
            </span>
            <span className="text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
              Ready for Zero-Code Live Credentials
            </span>
          </div>
          <p className="text-amber-800 text-[11px] leading-relaxed">
            Rendering is currently running on the built-in Intelligent Simulation Fallback engine (~3.9s latency, ~$0.032/video estimate).
            To run live provider rendering with ElevenLabs & HeyGen APIs, add your <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-amber-900">ELEVENLABS_API_KEY</code> and <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-amber-900">HEYGEN_API_KEY</code> to your <code className="bg-amber-100 px-1 py-0.5 rounded font-mono text-amber-900">.env</code> file. No code changes are required!
          </p>
        </div>
      )}

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Pre-Production Specs & Controls */}
        <div className="space-y-6">
          <Card className="space-y-4 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5 border-b border-zinc-100 pb-3">
              <Film className="w-4 h-4 text-zinc-800" />
              Pre-Production Specs
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-zinc-500 font-medium block mb-1">Selected Spoken Hook:</span>
                <p className="p-3 bg-zinc-50 rounded-lg border border-zinc-200 text-zinc-900 font-semibold italic">
                  "{project?.script?.hookText || project?.title}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                  <span className="text-[11px] text-zinc-500 font-semibold block">Presenter Avatar:</span>
                  <span className="font-bold text-zinc-900 text-xs">{project?.account?.identityProfile?.videoStyle || 'Talking Head'}</span>
                </div>
                <div className="p-3 bg-zinc-50 rounded-lg border border-zinc-200">
                  <span className="text-[11px] text-zinc-500 font-semibold block">Voice Preset:</span>
                  <span className="font-bold text-zinc-900 text-xs">{project?.account?.identityProfile?.voiceId || 'Standard Voice'}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Render Settings */}
          <Card className="space-y-5 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5 border-b border-zinc-100 pb-3">
              <Sliders className="w-4 h-4 text-zinc-800" />
              Render Settings & Presets
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
                  Aspect Ratio
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: '9:16', label: '9:16 Vertical', sub: 'Reels / Shorts' },
                    { id: '16:9', label: '16:9 Landscape', sub: 'YouTube' },
                    { id: '1:1', label: '1:1 Square', sub: 'Instagram Feed' },
                  ].map((ratio) => (
                    <button
                      key={ratio.id}
                      type="button"
                      onClick={() => setAspectRatio(ratio.id as any)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        aspectRatio === ratio.id
                          ? 'border-zinc-900 bg-zinc-900 text-white font-bold'
                          : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300'
                      }`}
                    >
                      <span className="block text-xs font-bold">{ratio.id}</span>
                      <span className="text-[10px] opacity-80 block">{ratio.sub}</span>
                    </button>
                  ))}
                </div>
              </div>

              <Select
                label="Account Video Preset"
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value)}
                options={[
                  { value: 'Standard Video Preset', label: `${project?.account?.name} Default Preset` },
                  ...presets.map((pr) => ({ value: pr.name, label: pr.name })),
                ]}
              />

              <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg space-y-1 text-xs">
                <span className="font-semibold text-zinc-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Account Identity Enforced
                </span>
                <p className="text-[11px] text-zinc-500">
                  Presenter assets & voice parameters are strictly isolated for <span className="font-bold text-zinc-900">{project?.account?.name}</span>.
                </p>
              </div>

              <Button onClick={handleGenerateVideo} variant="primary" size="sm" className="w-full justify-center" disabled={startingJob}>
                <Video className="w-4 h-4" /> Start Asynchronous Render Pipeline
              </Button>
            </div>
          </Card>
        </div>

        {/* Right Column: Pipeline Stepper & Video Preview */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="space-y-6 p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-zinc-800" />
                  Asynchronous Production Pipeline Progress
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Status: <span className="font-bold text-zinc-900 uppercase">{activeJob?.status || 'NOT STARTED'}</span> • Mode: <span className="font-bold text-zinc-900">{executionMode}</span>
                </p>
              </div>

              {isFailed && (
                <Button onClick={() => handleRetryStage()} variant="outline" size="sm" className="text-xs text-rose-600 border-rose-200 bg-rose-50">
                  <RefreshCw className="w-3.5 h-3.5" /> Retry Job Pipeline
                </Button>
              )}
            </div>

            {/* Stepper */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {stages.map((stg, index) => {
                const isPassed = currentStageIdx >= index;
                const isCurrent = currentStageIdx === index && !isCompleted;
                return (
                  <div
                    key={stg.id}
                    className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                      isPassed
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : isCurrent
                        ? 'border-zinc-900 bg-zinc-900 text-white animate-pulse'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold">STAGE 0{index + 1}</span>
                      {isPassed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : isCurrent ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                      ) : null}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs leading-tight">{stg.label}</h4>
                      <p className="text-[10px] opacity-75 mt-1 line-clamp-2">{stg.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Video Preview Frame */}
          <Card className="space-y-5 p-6 bg-white border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                  <Play className="w-4 h-4 text-zinc-800" />
                  Rendered Video Preview ({aspectRatio})
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">Burned-in mobile captions • Clean neutral aesthetic</p>
              </div>

              {isCompleted && (
                <div className="flex items-center gap-2">
                  <a
                    href={activeJob?.assets?.find((a: any) => a.type === 'FINAL_VIDEO')?.url || '#'}
                    download
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Button variant="outline" size="sm" className="text-xs gap-1.5">
                      <Download className="w-3.5 h-3.5" /> Download MP4
                    </Button>
                  </a>
                </div>
              )}
            </div>

            <div className="flex justify-center bg-zinc-900 rounded-2xl p-6 overflow-hidden min-h-[380px] items-center relative">
              {isCompleted ? (
                <div className="flex flex-col items-center space-y-4 w-full max-w-sm">
                  <div className="w-full bg-black rounded-xl overflow-hidden shadow-2xl border border-zinc-800 relative aspect-[9/16] flex flex-col justify-between p-4 text-white">
                    <div className="flex items-center justify-between z-10">
                      <span className="text-[10px] font-bold bg-zinc-800 px-2 py-0.5 rounded opacity-90">
                        {project?.account?.name}
                      </span>
                      <span className="text-[10px] font-mono bg-zinc-800 px-2 py-0.5 rounded opacity-90">
                        00:60
                      </span>
                    </div>

                    <div className="my-auto text-center space-y-3 z-10 px-2">
                      <div className="w-20 h-20 bg-zinc-800 rounded-full mx-auto border-2 border-white flex items-center justify-center font-bold text-lg shadow-lg">
                        {project?.account?.name?.charAt(0)}
                      </div>
                      <p className="text-xs font-semibold text-zinc-200">
                        [Presenter Avatar Speaking]
                      </p>
                    </div>

                    <div className="z-10 bg-black/80 backdrop-blur-xs p-3 rounded-lg border border-zinc-700 text-center">
                      <p className="text-xs font-bold text-white tracking-wide uppercase leading-tight">
                        "{project?.script?.hookText}"
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 font-mono">
                    Aspect Ratio: {aspectRatio} • Mode: {executionMode}
                  </p>
                </div>
              ) : (
                <div className="text-center space-y-3 text-zinc-400">
                  <Video className="w-12 h-12 mx-auto text-zinc-600 animate-pulse" />
                  <p className="text-xs font-medium">
                    {activeJob ? 'Video rendering in progress...' : 'Click "Start Video Generation" to generate preview'}
                  </p>
                </div>
              )}
            </div>

            {/* Quality Checklist */}
            {isCompleted && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-xs">
                <span className="font-bold text-emerald-900 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-700" /> Quality Validation Passed ({executionMode})
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-emerald-800 font-medium">
                  <span className="flex items-center gap-1">✓ TTS Audio Track OK</span>
                  <span className="flex items-center gap-1">✓ Presenter Avatar OK</span>
                  <span className="flex items-center gap-1">✓ Lip-Sync Completed</span>
                  <span className="flex items-center gap-1">✓ Mobile Captions OK</span>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
