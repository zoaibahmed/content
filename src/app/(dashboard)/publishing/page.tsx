'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Share2,
  Calendar,
  Sparkles,
  CheckCircle2,
  Clock,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  Send,
  Sliders,
  Layers,
  ExternalLink,
  Info,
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

  // Active Project Data
  const [activeProject, setActiveProject] = useState<any>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string>('');
  const [headlineInput, setHeadlineInput] = useState<string>('');

  // Metadata Form State
  const [metaForm, setMetaForm] = useState({
    title: '',
    description: '',
    hashtags: '',
    ctaLine: '',
  });

  // Scheduled Records Queue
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
    } catch (error) {
      toast.error('Failed to load Publishing Hub');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishingData();
  }, []);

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
        body: JSON.stringify({
          accountId: activeProject.accountId,
          contentProjectId: activeProject.id,
          headlineText: headlineInput,
        }),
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
        body: JSON.stringify({
          contentProjectId: activeProject.id,
          platform: selectedPlatform,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to optimize metadata');

      setMetaForm({
        title: data.metadata.title,
        description: data.metadata.description,
        hashtags: data.metadata.hashtags,
        ctaLine: data.metadata.ctaLine,
      });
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
        body: JSON.stringify({
          contentProjectId: activeProject.id,
          accountId: activeProject.accountId,
          platform: selectedPlatform,
        }),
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
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Social Publishing & Thumbnail Hub</h2>
            <Badge variant="purple">Phase 4 Engine</Badge>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Branded thumbnails, platform metadata, instant social publishing, and schedule queue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/calendar">
            <Button variant="outline" size="sm" className="gap-2">
              <Calendar className="w-4 h-4" /> Open Calendar
            </Button>
          </Link>
          <Button onClick={handlePublishNow} variant="primary" size="sm" disabled={publishing || !activeProject} className="bg-emerald-700 hover:bg-emerald-800">
            <Send className={`w-4 h-4 ${publishing ? 'animate-spin' : ''}`} />
            {publishing ? 'Publishing...' : 'Publish Content Now'}
          </Button>
        </div>
      </div>

      {/* Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Project Picker & Thumbnail Studio */}
        <div className="space-y-6">
          {/* Project Picker */}
          <Card className="space-y-4 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
              Select Content Project
            </h3>

            <Select
              label="Approved Content Project"
              value={selectedProjectId}
              onChange={(e) => handleSelectProject(e.target.value)}
              options={projects.map((p) => ({
                value: p.id,
                label: `${p.title} (${p.account?.name || 'Account'})`,
              }))}
            />

            <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs space-y-1">
              <span className="font-semibold text-zinc-800">Account Brand Target:</span>
              <p className="text-zinc-900 font-bold">{activeProject?.account?.name || 'None'}</p>
              <p className="text-[11px] text-zinc-500">
                Niche: {activeProject?.account?.niche} • Tone: {activeProject?.account?.contentTone}
              </p>
            </div>
          </Card>

          {/* Account-Branded Thumbnail Studio */}
          <Card className="space-y-4 p-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5 border-b border-zinc-100 pb-3">
              <ImageIcon className="w-4 h-4 text-zinc-800" />
              Account-Branded Thumbnail Studio
            </h3>

            <Input
              label="Thumbnail Overlay Headline"
              value={headlineInput}
              onChange={(e) => setHeadlineInput(e.target.value)}
            />

            <Button
              onClick={handleGenerateThumbnail}
              variant="outline"
              size="sm"
              className="w-full justify-center text-xs"
              disabled={generatingThumb}
            >
              <Sparkles className={`w-3.5 h-3.5 ${generatingThumb ? 'animate-spin' : ''}`} />
              Generate Brand Thumbnail
            </Button>

            {/* Thumbnail Canvas Frame */}
            <div className="w-full h-48 bg-zinc-900 rounded-xl border border-zinc-800 flex items-center justify-center p-4 relative overflow-hidden text-center">
              {thumbnailUrl ? (
                <div className="space-y-2 z-10">
                  <span className="text-[10px] font-bold bg-zinc-800 text-emerald-400 px-2 py-0.5 rounded uppercase">
                    Brand Style Enforced
                  </span>
                  <p className="text-sm font-bold text-white uppercase tracking-tight">{headlineInput}</p>
                  <p className="text-[10px] text-zinc-400 font-mono">{activeProject?.account?.name}</p>
                </div>
              ) : (
                <div className="text-zinc-500 text-xs space-y-1">
                  <ImageIcon className="w-8 h-8 mx-auto text-zinc-600" />
                  <p>Click "Generate Brand Thumbnail" to render asset</p>
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: Title/Description Optimizer & Publishing Queue (2 Cols wide) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Metadata & Caption Optimizer */}
          <Card className="space-y-5 p-6 bg-white border border-zinc-200">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-zinc-800" />
                  Platform Title, Caption & Hashtags
                </h3>
                <p className="text-[11px] text-zinc-500 mt-0.5">Optimized for search indexing and social engagement</p>
              </div>

              <div className="flex items-center gap-3">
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
                  className="text-xs py-1"
                />

                <Button onClick={handleOptimizeMetadata} variant="outline" size="sm" disabled={optimizingMeta} className="text-xs">
                  <RefreshCw className={`w-3.5 h-3.5 ${optimizingMeta ? 'animate-spin' : ''}`} /> Optimize
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <Input
                label="Post Title"
                value={metaForm.title}
                onChange={(e) => setMetaForm({ ...metaForm, title: e.target.value })}
              />

              <Textarea
                label="Caption / Description (Line Breaks & Formatting)"
                value={metaForm.description}
                onChange={(e) => setMetaForm({ ...metaForm, description: e.target.value })}
                rows={4}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Niche Hashtags"
                  value={metaForm.hashtags}
                  onChange={(e) => setMetaForm({ ...metaForm, hashtags: e.target.value })}
                />
                <Input
                  label="Call To Action Line"
                  value={metaForm.ctaLine}
                  onChange={(e) => setMetaForm({ ...metaForm, ctaLine: e.target.value })}
                />
              </div>
            </div>
          </Card>

          {/* Publishing Queue Table */}
          <Card className="space-y-4 p-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-3">
              <Share2 className="w-4 h-4 text-zinc-800" />
              Publishing Queue & Post History ({publishedQueue.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
                  <tr>
                    <th className="px-4 py-3">Project</th>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3">Platform</th>
                    <th className="px-4 py-3">Mode</th>
                    <th className="px-4 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 bg-white">
                  {publishedQueue.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-4 py-3 font-bold text-zinc-900">{item.title}</td>
                      <td className="px-4 py-3 text-zinc-600">{item.account?.name}</td>
                      <td className="px-4 py-3 text-zinc-800 font-medium">{item.account?.platform}</td>
                      <td className="px-4 py-3">
                        <Badge variant="neutral">SIMULATION_PUBLISHING</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Badge variant={item.status === 'PUBLISHED' ? 'success' : 'info'}>
                          {item.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
