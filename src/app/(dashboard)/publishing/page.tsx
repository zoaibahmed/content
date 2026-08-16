'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Share2,
  Calendar,
  Sparkles,
  Clock,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  Send,
  CheckCircle2,
  Layers,
  ExternalLink,
  Globe,
} from 'lucide-react';
import {
  Card,
  Button,
  Badge,
  Input,
  Select,
  Textarea,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function PublishingHubPage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [selectedPlatform, setSelectedPlatform] = useState<string>('Instagram');
  const [loading, setLoading] = useState(true);
  const [generatingThumb, setGeneratingThumb] = useState(false);
  const [optimizingMeta, setOptimizingMeta] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [activeProject, setActiveProject] = useState<any>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [headlineInput, setHeadlineInput] = useState<string>('');
  const [metaForm, setMetaForm] = useState({ title: '', description: '', hashtags: '', ctaLine: '' });
  const [publishedQueue, setPublishedQueue] = useState<any[]>([]);

  const fetchPublishingData = async () => {
    setLoading(true);
    try {
      const [projRes, accRes, schedRes] = await Promise.all([
        fetch('/api/content'),
        fetch('/api/accounts'),
        fetch('/api/publishing/schedule'),
      ]);
      const projData = await projRes.json();
      const accData = await accRes.json();
      const schedData = await schedRes.json();
      const validProjs = (projData.contentProjects || []).filter(
        (p: any) => p.status === 'APPROVED' || p.status === 'REVIEW' || p.status === 'SCRIPT'
      );
      setProjects(validProjs);
      setAccounts(accData.accounts || []);
      setPublishedQueue(schedData.scheduledProjects || []);
      if (validProjs.length > 0 && !selectedProjectId) {
        setSelectedProjectId(validProjs[0].id);
        setActiveProject(validProjs[0]);
        setHeadlineInput(validProjs[0].title);
      }
    } catch {
      toast.error('Failed to load Publishing Hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPublishingData(); }, []);

  const handleSelectProject = (projId: string) => {
    setSelectedProjectId(projId);
    const p = projects.find((item) => item.id === projId);
    if (p) {
      setActiveProject(p);
      setHeadlineInput(p.title);
      setMetaForm({
        title: p.publishingMetadata?.title || p.title,
        description: p.publishingMetadata?.description || '',
        hashtags: p.publishingMetadata?.hashtags || '',
        ctaLine: p.publishingMetadata?.ctaLine || '',
      });
    }
  };

  const handleGenerateThumbnail = async () => {
    if (!activeProject) return;
    setGeneratingThumb(true);
    try {
      const res = await fetch('/api/publishing/thumbnail', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId: activeProject.accountId, contentProjectId: activeProject.id, headlineText: headlineInput }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate thumbnail');
      setThumbnailUrl(data.thumbnail.imageUrl);
      toast.success('Account-branded thumbnail generated!');
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setGeneratingThumb(false);
    }
  };

  const handleOptimizeMetadata = async () => {
    if (!activeProject) return;
    setOptimizingMeta(true);
    try {
      const res = await fetch('/api/publishing/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentProjectId: activeProject.id, platform: selectedPlatform }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to optimize metadata');
      setMetaForm({ title: data.metadata.title, description: data.metadata.description, hashtags: data.metadata.hashtags, ctaLine: data.metadata.ctaLine });
      toast.success('Platform metadata optimized for ' + selectedPlatform);
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setOptimizingMeta(false);
    }
  };

  const handlePublishNow = async () => {
    if (!activeProject) return;
    setPublishing(true);
    try {
      const res = await fetch('/api/publishing/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contentProjectId: activeProject.id, accountId: activeProject.accountId, platform: selectedPlatform }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Publishing failed');
      toast.success(`Published to ${selectedPlatform}! (${data.publication.executionMode})`);
      fetchPublishingData();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setPublishing(false);
    }
  };

  const publishedCount = publishedQueue.filter(p => p.status === 'PUBLISHED').length;

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader className="h-12 w-1/3" />
        <SkeletonLoader className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/40">
              <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Publishing Hub</h1>
            <Badge variant="purple">Phase 4</Badge>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 ml-12">Branded thumbnails, platform metadata, instant social publishing, and schedule queue.</p>
        </div>

        <div className="flex items-center gap-3 ml-12 sm:ml-0">
          <Link href="/calendar">
            <Button variant="outline" size="sm" className="gap-2">
              <Calendar className="w-4 h-4" />
              View Calendar
            </Button>
          </Link>
          <Button
            onClick={handlePublishNow}
            variant="gradient"
            size="sm"
            disabled={publishing || !activeProject}
            className="gap-2"
          >
            <Send className={`w-4 h-4 ${publishing ? 'animate-spin' : ''}`} />
            {publishing ? 'Publishing...' : 'Publish Now'}
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="flex items-center gap-4 p-4">
          <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Published</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">{publishedCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/40">
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Queued</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">{publishedQueue.length - publishedCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="p-2.5 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/40">
            <Layers className="w-4 h-4 text-violet-600 dark:text-violet-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Ready Projects</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">{projects.length}</p>
          </div>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="space-y-5">
          {/* Project Picker */}
          <Card className="space-y-4 p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-white/[0.08] pb-3 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              Select Content Project
            </h2>
            <Select
              label="Approved Content Project"
              value={selectedProjectId}
              onChange={(e) => handleSelectProject(e.target.value)}
              options={projects.map((p) => ({ value: p.id, label: `${p.title} (${p.account?.name || 'Account'})` }))}
            />
            {activeProject && (
              <div className="p-3 bg-zinc-50 dark:bg-white/[0.03] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs space-y-1">
                <span className="font-semibold text-zinc-500 dark:text-zinc-400 uppercase text-[10px] tracking-wide">Selected Account</span>
                <p className="font-black text-zinc-900 dark:text-white">{activeProject?.account?.name || 'None'}</p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Niche: {activeProject?.account?.niche} * Tone: {activeProject?.account?.contentTone}
                </p>
              </div>
            )}
          </Card>

          {/* Thumbnail Studio */}
          <Card className="space-y-4 p-5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 border-b border-zinc-100 dark:border-white/[0.08] pb-3 flex items-center gap-2">
              <ImageIcon className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400" />
              Thumbnail Studio
            </h2>
            <Input
              label="Overlay Headline"
              value={headlineInput}
              onChange={(e) => setHeadlineInput(e.target.value)}
              placeholder="Enter compelling headline..."
            />
            <Button
              onClick={handleGenerateThumbnail}
              variant="outline"
              size="sm"
              className="w-full justify-center gap-2"
              disabled={generatingThumb}
            >
              <Sparkles className={`w-3.5 h-3.5 ${generatingThumb ? 'animate-spin' : ''}`} />
              {generatingThumb ? 'Generating...' : 'Generate Brand Thumbnail'}
            </Button>

            {/* Thumbnail Canvas */}
            <div className="w-full aspect-video bg-zinc-900 dark:bg-black/50 rounded-xl border border-zinc-800 dark:border-white/[0.08] flex items-center justify-center relative overflow-hidden">
              {thumbnailUrl ? (
                <div className="text-center space-y-2 p-4 z-10">
                  <span className="text-[10px] font-black bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full uppercase border border-emerald-500/30">
                    Brand Style Enforced
                  </span>
                  <p className="text-sm font-black text-white uppercase tracking-tight mt-2">{headlineInput}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">{activeProject?.account?.name}</p>
                </div>
              ) : (
                <div className="text-center text-zinc-500 text-xs space-y-2">
                  <ImageIcon className="w-8 h-8 mx-auto text-zinc-600" />
                  <p>Click Generate to render thumbnail</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column (2 cols wide) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Metadata Optimizer */}
          <Card className="space-y-5 p-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-3">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                  Platform Metadata & Caption
                </h2>
                <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">Optimized for search indexing and social engagement</p>
              </div>
              <div className="flex items-center gap-2">
                <Select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  options={[
                    { value: 'Instagram', label: 'Instagram' },
                    { value: 'YouTube', label: 'YouTube' },
                    { value: 'TikTok', label: 'TikTok' },
                    { value: 'Facebook', label: 'Facebook' },
                    { value: 'LinkedIn', label: 'LinkedIn' },
                    { value: 'Twitter', label: 'Twitter / X' },
                  ]}
                  className="text-xs"
                />
                <Button onClick={handleOptimizeMetadata} variant="outline" size="sm" disabled={optimizingMeta} className="gap-1.5 whitespace-nowrap">
                  <RefreshCw className={`w-3.5 h-3.5 ${optimizingMeta ? 'animate-spin' : ''}`} />
                  Optimize
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <Input label="Post Title" value={metaForm.title} onChange={(e) => setMetaForm({ ...metaForm, title: e.target.value })} />
              <Textarea
                label="Caption / Description"
                value={metaForm.description}
                onChange={(e) => setMetaForm({ ...metaForm, description: e.target.value })}
                rows={4}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Niche Hashtags" value={metaForm.hashtags} onChange={(e) => setMetaForm({ ...metaForm, hashtags: e.target.value })} />
                <Input label="Call To Action" value={metaForm.ctaLine} onChange={(e) => setMetaForm({ ...metaForm, ctaLine: e.target.value })} />
              </div>
            </div>
          </Card>

          {/* Publishing Queue Table */}
          <Card className="space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-white/[0.08] pb-4">
              <Share2 className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              Publishing Queue & Post History ({publishedQueue.length})
            </h2>

            <div className="overflow-x-auto rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                    {['Project', 'Account', 'Platform', 'Mode', 'Status'].map(h => (
                      <th key={h} className={`px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-white/[0.03] ${h === 'Status' ? 'text-right' : ''}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                  {publishedQueue.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-4 py-3.5 font-bold text-zinc-900 dark:text-white">{item.title}</td>
                      <td className="px-4 py-3.5 text-zinc-500 dark:text-zinc-400">{item.account?.name}</td>
                      <td className="px-4 py-3.5 font-medium text-zinc-700 dark:text-zinc-300">{item.account?.platform}</td>
                      <td className="px-4 py-3.5"><Badge variant="neutral">SIMULATION</Badge></td>
                      <td className="px-4 py-3.5 text-right">
                        <Badge variant={item.status === 'PUBLISHED' ? 'success' : 'info'}>{item.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {publishedQueue.length === 0 && (
                <div className="text-center py-12 text-zinc-400 dark:text-zinc-500 text-sm">No published or scheduled posts yet.</div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
