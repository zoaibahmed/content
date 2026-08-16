'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  Zap,
  CheckCircle2,
  Clock,
  RefreshCw,
  Copy,
  History,
  Check,
  FileText,
  Sliders,
  HelpCircle,
  Video,
} from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  Input,
  Select,
  Textarea,
  Modal,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function ScriptStudioPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [project, setProject] = useState<any>(null);
  const [script, setScript] = useState<any>(null);
  const [hooks, setHooks] = useState<any[]>([]);
  const [selectedHookText, setSelectedHookText] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [generatingHooks, setGeneratingHooks] = useState(false);
  const [generatingScript, setGeneratingScript] = useState(false);
  const [improvingScript, setImprovingScript] = useState(false);

  // Settings
  const [targetDuration, setTargetDuration] = useState('60 sec');
  const [customInstruction, setCustomInstruction] = useState('');

  // Versioning state
  const [candidateScript, setCandidateScript] = useState<any | null>(null);
  const [showVersionsModal, setShowVersionsModal] = useState(false);

  const fetchProjectData = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/content`);
      const data = await res.json();
      const p = (data.contentProjects || []).find((item: any) => item.id === params.id);

      if (!p) {
        toast.error('Content project not found');
        router.push('/content');
        return;
      }

      setProject(p);

      // Fetch or generate hooks
      const hookRes = await fetch('/api/ai/hooks/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentProjectId: p.id, ideaId: p.ideaId }),
      });
      const hookData = await hookRes.json();
      const loadedHooks = hookData.hooks || [];
      setHooks(loadedHooks);

      if (loadedHooks.length > 0) {
        setSelectedHookText(loadedHooks[0].text);
      }

      // Generate or fetch script
      const scriptRes = await fetch('/api/ai/scripts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentProjectId: p.id,
          ideaId: p.ideaId,
          selectedHook: loadedHooks[0]?.text || p.title,
          targetDuration: '60 sec',
        }),
      });
      const scriptData = await scriptRes.json();
      setScript(scriptData.script);
    } catch (error: any) {
      toast.error('Error initializing Script Studio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [params.id]);

  const handleRegenerateHooks = async () => {
    setGeneratingHooks(true);
    try {
      const res = await fetch('/api/ai/hooks/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentProjectId: project.id, ideaId: project.ideaId }),
      });
      const data = await res.json();
      setHooks(data.hooks || []);
      if (data.hooks?.length > 0) {
        setSelectedHookText(data.hooks[0].text);
      }
      toast.success('Generated fresh spoken hooks!');
    } catch (error) {
      toast.error('Failed to regenerate hooks');
    } finally {
      setGeneratingHooks(false);
    }
  };

  const handleSelectHook = async (hookText: string) => {
    setSelectedHookText(hookText);
    if (!script) return;

    const newFullText = `${hookText}\n\n${script.introText}\n\n${script.mainValueText}\n\n${script.examplesText}\n\n${script.ctaText}`;
    
    setScript({
      ...script,
      hookText,
      fullText: newFullText,
      wordCount: newFullText.split(/\s+/).filter(Boolean).length,
    });

    try {
      await fetch('/api/ai/scripts/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptId: script.id,
          candidateScript: {
            ...script,
            hookText,
            fullText: newFullText,
            instruction: 'Selected Spoken Hook',
          },
        }),
      });
      toast.success('Hook selected and updated in script!');
    } catch (e) {
      // Ignore background sync error
    }
  };

  const handleRegenerateScript = async () => {
    setGeneratingScript(true);
    try {
      const res = await fetch('/api/ai/scripts/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentProjectId: project.id,
          ideaId: project.ideaId,
          selectedHook: selectedHookText,
          targetDuration,
        }),
      });
      const data = await res.json();
      setScript(data.script);
      setCandidateScript(null);
      toast.success(`Generated script calibrated for ${targetDuration}`);
    } catch (error) {
      toast.error('Failed to generate script');
    } finally {
      setGeneratingScript(false);
    }
  };

  const handleImproveScript = async (presetInstruction?: string) => {
    const instruction = presetInstruction || customInstruction;
    if (!instruction.trim()) {
      toast.error('Please enter an improvement instruction');
      return;
    }

    setImprovingScript(true);
    try {
      const res = await fetch('/api/ai/scripts/improve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptId: script.id,
          instruction: instruction,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to improve script');

      setCandidateScript(data.improvedScript);
      toast.success('AI Revision generated! Compare and choose to apply.');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setImprovingScript(false);
    }
  };

  const handleApplyCandidate = async () => {
    if (!candidateScript || !script) return;

    try {
      const res = await fetch('/api/ai/scripts/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scriptId: script.id,
          candidateScript: {
            ...candidateScript,
            instruction: customInstruction || 'Applied AI Revision',
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to apply script revision');

      setScript(data.script);
      setCandidateScript(null);
      setCustomInstruction('');
      toast.success(`Applied AI revision! (Version ${data.script.currentVersion})`);
    } catch (error: any) {
      toast.error(error.message || 'Failed to apply script');
    }
  };

  const handleRestoreVersion = async (versionId: string) => {
    try {
      const res = await fetch(`/api/ai/scripts/${script.id}/restore`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error('Failed to restore version');

      setScript(data.script);
      setShowVersionsModal(false);
      toast.success(`Restored Version ${data.restoredVersion.versionNumber}`);
    } catch (error: any) {
      toast.error(error.message);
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

  const presetInstructions = [
    'Make it more engaging and conversational',
    'Make it shorter and punchier',
    'Add storytelling elements',
    'Make the hook stronger',
    'Simplify language for beginners',
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
        <div className="flex items-center gap-4">
          <Link href="/content">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" /> Back to Content
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-zinc-900 dark:text-zinc-50 tracking-tight">{project?.title}</h2>
              <Badge variant="purple">Script & Hook Studio</Badge>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Account: <span className="font-bold text-zinc-800 dark:text-zinc-200">{project?.account?.name}</span> ({project?.account?.platform})
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={() => setShowVersionsModal(true)} variant="outline" size="sm" className="gap-2">
            <History className="w-4 h-4" /> Version History ({script?.versions?.length || 1})
          </Button>
          <Button onClick={handleRegenerateScript} variant="primary" size="sm" disabled={generatingScript} className="gap-2">
            <RefreshCw className={`w-4 h-4 ${generatingScript ? 'animate-spin' : ''}`} />
            Regenerate Script
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Hook Selector & Format Recommendation */}
        <div className="space-y-6">
          {/* Format Recommendation Card */}
          <Card className="space-y-3 p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                AI Format Recommendation
              </span>
              <Badge variant="success">{script?.formatRecommendation || 'Talking Head'}</Badge>
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {script?.formatReason || 'Talking head format delivers high personal authority and retention for this niche.'}
            </p>
          </Card>

          {/* Hook Generator & Selector */}
          <Card className="space-y-4 p-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-500" />
                  Select Spoken Hook
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">First 3 seconds attention hooks</p>
              </div>
              <Button onClick={handleRegenerateHooks} variant="outline" size="sm" disabled={generatingHooks}>
                <RefreshCw className={`w-3.5 h-3.5 ${generatingHooks ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            <div className="space-y-2.5">
              {hooks.map((hk, idx) => {
                const isSelected = selectedHookText === hk.text;
                return (
                  <div
                    key={hk.id || idx}
                    onClick={() => handleSelectHook(hk.text)}
                    className={`p-3.5 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-100 ring-2 ring-indigo-500/30'
                        : 'border-zinc-200 dark:border-white/[0.08] bg-zinc-50/60 dark:bg-[#161926] text-zinc-800 dark:text-zinc-200 hover:border-zinc-300 dark:hover:border-white/[0.15]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-md ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-zinc-200 dark:bg-white/[0.08] text-zinc-700 dark:text-zinc-300'
                      }`}>
                        {hk.style}
                      </span>
                      <span className={`font-bold text-[11px] ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-emerald-600 dark:text-emerald-400'}`}>
                        Score: {hk.score}/100
                      </span>
                    </div>
                    <p className="font-semibold leading-relaxed">"{hk.text}"</p>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Duration Calibrator */}
          <Card className="space-y-4 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
              Duration Calibrator
            </h3>

            <Select
              label="Target Video Duration"
              value={targetDuration}
              onChange={(e) => setTargetDuration(e.target.value)}
              options={[
                { value: '15 sec', label: '15 sec (~40 words)' },
                { value: '30 sec', label: '30 sec (~75 words)' },
                { value: '45 sec', label: '45 sec (~115 words)' },
                { value: '60 sec', label: '60 sec (~150 words)' },
                { value: '90 sec', label: '90 sec (~225 words)' },
              ]}
            />

            <div className="p-3 bg-zinc-50/80 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl flex items-center justify-between text-xs">
              <span className="text-zinc-500 dark:text-zinc-400 font-medium">Actual Script Word Count:</span>
              <span className="font-bold text-zinc-900 dark:text-zinc-100">{script?.wordCount || 0} words</span>
            </div>

            <Button onClick={handleRegenerateScript} variant="outline" size="sm" className="w-full justify-center text-xs">
              Recalibrate Script Length
            </Button>
          </Card>
        </div>

        {/* Right Column: Structured Script & Revision Assistant (2 Cols wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Main Structured Script Card */}
          <Card className="space-y-6 p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-4">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-zinc-800 dark:text-zinc-200" />
                  Spoken Script Version {script?.currentVersion || 1}
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Structured for natural spoken video delivery</p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(script?.fullText || '');
                    toast.success('Script copied to clipboard');
                  }}
                  className="gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Script
                </Button>
              </div>
            </div>

            {/* Script Breakdown Sections */}
            <div className="space-y-3.5">
              {/* Hook Section */}
              <div className="p-4 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-800/40 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 bg-amber-100 dark:bg-amber-900/60 px-2 py-0.5 rounded uppercase">
                  1. HOOK (0 - 3 sec)
                </span>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-2">"{script?.hookText}"</p>
              </div>

              {/* Intro Section */}
              <div className="p-4 bg-zinc-50/70 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 bg-zinc-200 dark:bg-white/[0.08] px-2 py-0.5 rounded uppercase">
                  2. INTRODUCTION (3 - 10 sec)
                </span>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 mt-2 leading-relaxed">{script?.introText}</p>
              </div>

              {/* Main Value Section */}
              <div className="p-4 bg-zinc-50/70 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-950/60 px-2 py-0.5 rounded uppercase">
                  3. MAIN VALUE & BREAKDOWN (10 - 45 sec)
                </span>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 mt-2 leading-relaxed">{script?.mainValueText}</p>
              </div>

              {/* Examples Section */}
              <div className="p-4 bg-zinc-50/70 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-violet-700 dark:text-violet-300 bg-violet-100 dark:bg-violet-950/60 px-2 py-0.5 rounded uppercase">
                  4. EXAMPLES & PROOF POINT (45 - 55 sec)
                </span>
                <p className="text-xs font-medium text-zinc-800 dark:text-zinc-200 mt-2 leading-relaxed">{script?.examplesText}</p>
              </div>

              {/* CTA Section */}
              <div className="p-4 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-800/40 rounded-xl space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded uppercase">
                  5. CALL TO ACTION (55 - 60 sec)
                </span>
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mt-2">{script?.ctaText}</p>
              </div>
            </div>
          </Card>

          {/* AI Script Revision Assistant */}
          <Card className="space-y-4 p-6">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  AI Script Improvement Assistant
                </h3>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">Request specific revisions to refine the spoken script</p>
              </div>
            </div>

            {/* Preset Improvement Chips */}
            <div className="flex flex-wrap gap-2">
              {presetInstructions.map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleImproveScript(chip)}
                  disabled={improvingScript}
                  className="px-3 py-1.5 bg-zinc-100 dark:bg-[#161926] hover:bg-zinc-200 dark:hover:bg-[#202436] text-zinc-800 dark:text-zinc-200 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-white/[0.08] transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Custom Instruction Input */}
            <div className="flex gap-2">
              <Input
                placeholder="Or type custom instruction (e.g., 'Make it punchier and add a warning')..."
                value={customInstruction}
                onChange={(e) => setCustomInstruction(e.target.value)}
                className="text-xs"
              />
              <Button
                onClick={() => handleImproveScript()}
                variant="primary"
                size="sm"
                disabled={improvingScript}
                className="shrink-0"
              >
                {improvingScript ? 'Improving...' : 'Improve Script'}
              </Button>
            </div>

            {/* Candidate Improved Script Comparison Box */}
            {candidateScript && (
              <div className="mt-4 p-5 bg-zinc-900 dark:bg-[#161926] text-white rounded-2xl border border-zinc-800 dark:border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-800 dark:border-white/[0.08] pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Candidate AI Revision Ready
                  </span>
                  <Badge variant="purple">Candidate Version</Badge>
                </div>
                <div className="text-xs leading-relaxed space-y-2 text-zinc-200">
                  <p className="font-semibold text-white">"{candidateScript.fullText}"</p>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setCandidateScript(null)} className="text-white border-zinc-700 bg-zinc-800 hover:bg-zinc-700">
                    Keep Original
                  </Button>
                  <Button variant="primary" size="sm" onClick={handleApplyCandidate} className="bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-600">
                    Apply Improved Version
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* VERSION HISTORY MODAL */}
      <Modal
        isOpen={showVersionsModal}
        onClose={() => setShowVersionsModal(false)}
        title="Script Version Control History"
      >
        <div className="space-y-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Compare past script iterations and restore any previous version.
          </p>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {script?.versions?.map((ver: any) => (
              <div
                key={ver.id}
                className="p-4 border border-zinc-200 dark:border-white/[0.08] bg-zinc-50/80 dark:bg-[#161926] rounded-xl space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-zinc-900 dark:text-zinc-100">Version {ver.versionNumber}</span>
                  <span className="text-[11px] text-zinc-400">
                    {new Date(ver.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400 font-medium">
                  Instruction: <span className="text-zinc-900 dark:text-zinc-200 font-semibold">{ver.instruction}</span>
                </p>
                <p className="text-zinc-800 dark:text-zinc-300 line-clamp-3 bg-white dark:bg-[#13151f] p-2.5 rounded-lg border border-zinc-200 dark:border-white/[0.08] italic font-mono text-[11px]">
                  "{ver.fullText}"
                </p>
                <div className="flex justify-end pt-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleRestoreVersion(ver.id)}
                    className="text-xs"
                  >
                    Restore Version {ver.versionNumber}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
