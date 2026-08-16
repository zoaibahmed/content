'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  Check,
  User,
  Palette,
  Mic,
  Sliders,
  ShieldCheck,
  Upload,
  Sparkles,
  Target,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Select,
  Textarea,
  Badge,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function AccountDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [account, setAccount] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'basic' | 'brand' | 'identity' | 'content' | 'strategy'>('basic');

  // Form State
  const [basicForm, setBasicForm] = useState<any>({});
  const [brandForm, setBrandForm] = useState<any>({});
  const [identityForm, setIdentityForm] = useState<any>({});
  const [contentForm, setContentForm] = useState<any>({});

  // Strategy Form State
  const [strategyForm, setStrategyForm] = useState<any>({
    focusTopics: '',
    avoidTopics: '',
    audiencePainPoints: '',
    ctaStrategy: '',
  });
  const [pillars, setPillars] = useState<any[]>([]);

  const fetchAccount = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/accounts/${params.id}`);
      if (!res.ok) throw new Error('Account not found');
      const data = await res.json();
      const acc = data.account;

      setAccount(acc);
      setBasicForm({
        name: acc.name || '',
        platform: acc.platform || 'Instagram',
        username: acc.username || '',
        niche: acc.niche || '',
        targetAudience: acc.targetAudience || '',
        language: acc.language || 'English',
        country: acc.country || 'United States',
        contentTone: acc.contentTone || 'Professional',
        contentStyle: acc.contentStyle || 'Educational',
        postingFrequency: acc.postingFrequency || 'Daily',
        preferredPostingTime: acc.preferredPostingTime || '09:00 AM',
        automationMode: acc.automationMode || 'REVIEW',
      });

      setBrandForm({
        logoUrl: acc.brandProfile?.logoUrl || '',
        primaryColor: acc.brandProfile?.primaryColor || '#0f172a',
        secondaryColor: acc.brandProfile?.secondaryColor || '#64748b',
        fonts: acc.brandProfile?.fonts || 'Inter, sans-serif',
        visualStyle: acc.brandProfile?.visualStyle || 'Clean Minimalist',
      });

      setIdentityForm({
        avatarUrl: acc.identityProfile?.avatarUrl || '',
        voiceId: acc.identityProfile?.voiceId || 'en-US-Standard-A',
        videoStyle: acc.identityProfile?.videoStyle || 'Talking Head',
      });

      setContentForm({
        preferredDuration: acc.automationSetting?.preferredDuration || '30-60 seconds',
        defaultFormat: acc.automationSetting?.defaultFormat || 'Talking Head',
        language: acc.automationSetting?.language || 'English',
        tone: acc.automationSetting?.tone || 'Informative',
        ctaStyle: acc.automationSetting?.ctaStyle || 'Follow for daily updates',
        captionStyle: acc.automationSetting?.captionStyle || 'Clean points with takeaways',
        hashtagStrategy: acc.automationSetting?.hashtagStrategy || '5 relevant niche hashtags',
        postingFrequency: acc.automationSetting?.postingFrequency || 'Daily',
        approvalMode: acc.automationSetting?.approvalMode || 'Manual Review',
      });

      // Fetch Strategy
      const stratRes = await fetch(`/api/ai/strategy/${params.id}`);
      if (stratRes.ok) {
        const stratData = await stratRes.json();
        if (stratData.strategy) {
          setStrategyForm({
            focusTopics: stratData.strategy.focusTopics || '',
            avoidTopics: stratData.strategy.avoidTopics || '',
            audiencePainPoints: stratData.strategy.audiencePainPoints || '',
            ctaStrategy: stratData.strategy.ctaStrategy || '',
          });
        }
        if (stratData.pillars) setPillars(stratData.pillars);
      }
    } catch (error: any) {
      toast.error(error.message);
      router.push('/accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccount();
  }, [params.id]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...basicForm,
        brandProfile: brandForm,
        identityProfile: identityForm,
        automationSetting: contentForm,
      };

      const res = await fetch(`/api/accounts/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      // Save strategy & pillars
      await fetch(`/api/ai/strategy/${params.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...strategyForm,
          pillars,
        }),
      });

      if (!res.ok) throw new Error('Failed to update account settings');

      toast.success('Account profile & AI strategy updated successfully');
      fetchAccount();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleAddPillar = () => {
    setPillars([...pillars, { name: '', description: '' }]);
  };

  const handleRemovePillar = (index: number) => {
    setPillars(pillars.filter((_, i) => i !== index));
  };

  const handlePillarChange = (index: number, field: 'name' | 'description', value: string) => {
    const updated = [...pillars];
    updated[index][field] = value;
    setPillars(updated);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader className="h-12 w-1/3" />
        <SkeletonLoader className="h-64 w-full" />
      </div>
    );
  }

  const tabs = [
    { id: 'basic', label: 'Basic Information', icon: User },
    { id: 'brand', label: 'Brand Profile', icon: Palette },
    { id: 'identity', label: 'AI Avatar & Identity', icon: Mic },
    { id: 'content', label: 'Content Settings', icon: Sliders },
    { id: 'strategy', label: 'Content Pillars & AI Strategy', icon: Target },
  ];

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div className="flex items-center gap-4">
          <Link href="/accounts">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" /> Back to Accounts
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold text-zinc-900 tracking-tight">{account?.name}</h2>
              <Badge variant="neutral">{account?.platform}</Badge>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              {account?.username} • {account?.niche}
            </p>
          </div>
        </div>

        <Button onClick={handleSave} variant="primary" size="sm" disabled={saving}>
          <Save className="w-4 h-4" />
          {saving ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-zinc-200 space-x-6 overflow-x-auto bg-white px-6 rounded-xl shadow-xs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 py-4 text-xs font-semibold border-b-2 transition-colors whitespace-nowrap ${
                isActive
                  ? 'border-zinc-900 text-zinc-900 font-bold'
                  : 'border-transparent text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Contents Form */}
      <form onSubmit={handleSave}>
        {/* Tab 1: Basic Information */}
        {activeTab === 'basic' && (
          <Card className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">
                Basic Account Overview
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Core account identity, audience target, and automation mode.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Account Name"
                value={basicForm.name}
                onChange={(e) => setBasicForm({ ...basicForm, name: e.target.value })}
                required
              />
              <Select
                label="Platform"
                value={basicForm.platform}
                onChange={(e) => setBasicForm({ ...basicForm, platform: e.target.value })}
                options={[
                  { value: 'Instagram', label: 'Instagram' },
                  { value: 'YouTube', label: 'YouTube' },
                  { value: 'TikTok', label: 'TikTok' },
                  { value: 'Facebook', label: 'Facebook' },
                  { value: 'LinkedIn', label: 'LinkedIn' },
                  { value: 'Twitter', label: 'Twitter / X' },
                ]}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Username / Handle"
                value={basicForm.username}
                onChange={(e) => setBasicForm({ ...basicForm, username: e.target.value })}
                required
              />
              <Input
                label="Niche / Category"
                value={basicForm.niche}
                onChange={(e) => setBasicForm({ ...basicForm, niche: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Target Audience"
                value={basicForm.targetAudience}
                onChange={(e) => setBasicForm({ ...basicForm, targetAudience: e.target.value })}
              />
              <Select
                label="Automation Mode"
                value={basicForm.automationMode}
                onChange={(e) => setBasicForm({ ...basicForm, automationMode: e.target.value })}
                options={[
                  { value: 'REVIEW', label: 'REVIEW (Manual approval before publishing)' },
                  { value: 'AUTO', label: 'AUTO (Autonomous AI creation & publishing)' },
                  { value: 'MANUAL', label: 'MANUAL (Draft assets only)' },
                ]}
              />
            </div>
          </Card>
        )}

        {/* Tab 2: Brand Profile */}
        {activeTab === 'brand' && (
          <Card className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">
                Brand Aesthetics & Assets
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Define visual styles, primary colors, fonts, and logo asset URLs.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <Input
                  label="Logo Asset URL"
                  value={brandForm.logoUrl}
                  onChange={(e) => setBrandForm({ ...brandForm, logoUrl: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Primary Brand Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={brandForm.primaryColor}
                      onChange={(e) => setBrandForm({ ...brandForm, primaryColor: e.target.value })}
                      className="w-9 h-9 p-0.5 rounded border border-zinc-300 cursor-pointer bg-white"
                    />
                    <Input
                      value={brandForm.primaryColor}
                      onChange={(e) => setBrandForm({ ...brandForm, primaryColor: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Secondary Color
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={brandForm.secondaryColor}
                      onChange={(e) => setBrandForm({ ...brandForm, secondaryColor: e.target.value })}
                      className="w-9 h-9 p-0.5 rounded border border-zinc-300 cursor-pointer bg-white"
                    />
                    <Input
                      value={brandForm.secondaryColor}
                      onChange={(e) => setBrandForm({ ...brandForm, secondaryColor: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        )}

        {/* Tab 3: Identity Profile */}
        {activeTab === 'identity' && (
          <Card className="space-y-8">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">
                AI Avatar & Voice Configuration
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Upload your photo to use as a presenter avatar in AI-generated videos.
              </p>
            </div>

            {/* ── Avatar Photo Upload ── */}
            <div className="flex flex-col sm:flex-row gap-8 items-start">
              {/* Preview circle */}
              <div className="flex-shrink-0">
                <div className="w-28 h-28 rounded-full border-4 border-zinc-200 overflow-hidden bg-zinc-100 flex items-center justify-center shadow-md">
                  {identityForm.avatarUrl ? (
                    <img
                      src={identityForm.avatarUrl}
                      alt="Avatar preview"
                      className="w-full h-full object-cover"
                      onError={() => setIdentityForm({ ...identityForm, avatarUrl: '' })}
                    />
                  ) : (
                    <div className="flex flex-col items-center text-zinc-400">
                      <Upload className="w-8 h-8 mb-1" />
                      <span className="text-[10px] font-semibold uppercase tracking-wide">No Photo</span>
                    </div>
                  )}
                </div>
                {identityForm.avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setIdentityForm({ ...identityForm, avatarUrl: '' })}
                    className="mt-2 w-28 text-center text-xs text-red-500 hover:text-red-700 font-medium"
                  >
                    Remove Photo
                  </button>
                )}
              </div>

              {/* Upload controls */}
              <div className="flex-1 space-y-4">
                {/* File upload button */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-2">
                    Upload Photo from Your Computer
                  </label>
                  <label
                    htmlFor="avatar-file-input"
                    className="inline-flex items-center gap-2 cursor-pointer px-4 py-2 bg-zinc-900 text-white text-xs font-semibold rounded-lg hover:bg-zinc-700 transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    Choose Photo (JPG, PNG, WEBP)
                  </label>
                  <input
                    id="avatar-file-input"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/jpg"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 5 * 1024 * 1024) {
                        toast.error('Photo must be under 5MB');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = (ev) => {
                        const dataUrl = ev.target?.result as string;
                        setIdentityForm({ ...identityForm, avatarUrl: dataUrl });
                        toast.success('Photo loaded! Click Save to apply.');
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Best results: square photo, face clearly visible, bright lighting. Max 5MB.
                  </p>
                </div>

                {/* OR: Paste a URL */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1">
                    Or Paste a Photo URL
                  </label>
                  <input
                    type="url"
                    value={identityForm.avatarUrl?.startsWith('data:') ? '' : identityForm.avatarUrl}
                    onChange={(e) => setIdentityForm({ ...identityForm, avatarUrl: e.target.value })}
                    placeholder="https://example.com/your-photo.jpg"
                    className="w-full border border-zinc-300 rounded-lg px-3 py-2 text-sm text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Works with any direct image URL. Upload to{' '}
                    <a href="https://imgbb.com" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">imgbb.com</a>{' '}
                    (free) and paste the link here.
                  </p>
                </div>
              </div>
            </div>

            {/* ── Voice & Style Settings ── */}
            <div className="border-t border-zinc-100 pt-6 grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Select
                label="Voice Preset (for AI narration)"
                value={identityForm.voiceId}
                onChange={(e) => setIdentityForm({ ...identityForm, voiceId: e.target.value })}
                options={[
                  { value: 'en-US-Neural2-F', label: '🎙️ Jenny — Female Neural (Free, Edge TTS)' },
                  { value: 'en-US-Neural2-M', label: '🎙️ Guy — Male Neural (Free, Edge TTS)' },
                  { value: 'en-US-Journey-D', label: '🎙️ Aria — Energetic Creator (Free, Edge TTS)' },
                  { value: 'en-GB-Neural2-B', label: '🎙️ Ryan — British Male (Free, Edge TTS)' },
                  { value: 'en-US-Standard-A', label: '💎 Executive Male (ElevenLabs — needs key)' },
                ]}
              />

              <Select
                label="Video Presenter Style"
                value={identityForm.videoStyle}
                onChange={(e) => setIdentityForm({ ...identityForm, videoStyle: e.target.value })}
                options={[
                  { value: 'Talking Head', label: 'Talking Head (Avatar speaks to camera)' },
                  { value: 'Faceless B-Roll', label: 'Faceless B-Roll (No face, voice only)' },
                  { value: 'Motion Graphics', label: 'Motion Graphics (Text animations)' },
                ]}
              />
            </div>

            {/* Status indicator */}
            <div className={`rounded-xl p-4 text-sm flex items-start gap-3 ${identityForm.avatarUrl ? 'bg-green-50 border border-green-200' : 'bg-amber-50 border border-amber-200'}`}>
              <span className="text-2xl">{identityForm.avatarUrl ? '✅' : '⚠️'}</span>
              <div>
                <p className={`font-semibold ${identityForm.avatarUrl ? 'text-green-800' : 'text-amber-800'}`}>
                  {identityForm.avatarUrl ? 'Avatar photo is set!' : 'No avatar photo yet'}
                </p>
                <p className={`text-xs mt-0.5 ${identityForm.avatarUrl ? 'text-green-600' : 'text-amber-600'}`}>
                  {identityForm.avatarUrl
                    ? 'Your photo will appear in AI-generated videos. Click Save Profile to confirm.'
                    : 'Upload a photo above to use your face as the AI video presenter avatar.'}
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Tab 4: Content Settings */}
        {activeTab === 'content' && (
          <Card className="space-y-6">
            <div>
              <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider">
                Account Content Rules & Preferences
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Configure format, CTA strategy, caption rules, and hashtag behavior.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select
                label="Default Content Format"
                value={contentForm.defaultFormat}
                onChange={(e) => setContentForm({ ...contentForm, defaultFormat: e.target.value })}
                options={[
                  { value: 'Talking Head', label: 'Talking Head' },
                  { value: 'AI Avatar', label: 'AI Avatar' },
                  { value: 'Faceless', label: 'Faceless' },
                  { value: 'Motion Graphics', label: 'Motion Graphics' },
                ]}
              />

              <Input
                label="Preferred Video Duration"
                value={contentForm.preferredDuration}
                onChange={(e) => setContentForm({ ...contentForm, preferredDuration: e.target.value })}
              />
            </div>
          </Card>
        )}

        {/* Tab 5: Content Pillars & AI Strategy */}
        {activeTab === 'strategy' && (
          <Card className="space-y-6">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
                  <Target className="w-4 h-4 text-zinc-800" />
                  Account Content Pillars & Strategy
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Define strategic focus topics, topics to avoid, and content pillars for AI idea generation.
                </p>
              </div>
              <Badge variant="purple">AI Prompt Enforced</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Textarea
                label="Topics to Focus On"
                value={strategyForm.focusTopics}
                onChange={(e) => setStrategyForm({ ...strategyForm, focusTopics: e.target.value })}
                placeholder="e.g. Dividend stocks, Market analysis, Beginner trading mistakes"
              />
              <Textarea
                label="Topics to Avoid"
                value={strategyForm.avoidTopics}
                onChange={(e) => setStrategyForm({ ...strategyForm, avoidTopics: e.target.value })}
                placeholder="e.g. High-risk penny stocks, unverified rumors, aggressive sales"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Audience Primary Pain Points"
                value={strategyForm.audiencePainPoints}
                onChange={(e) => setStrategyForm({ ...strategyForm, audiencePainPoints: e.target.value })}
                placeholder="e.g. Fear of losing money, lack of time for research"
              />
              <Input
                label="Strategic CTA Directive"
                value={strategyForm.ctaStrategy}
                onChange={(e) => setStrategyForm({ ...strategyForm, ctaStrategy: e.target.value })}
                placeholder="e.g. Direct audience to save reel & click link in bio"
              />
            </div>

            {/* Content Pillars Section */}
            <div className="space-y-4 pt-4 border-t border-zinc-100">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                    Content Pillars ({pillars.length})
                  </h4>
                  <p className="text-[11px] text-zinc-500">
                    The core thematic pillars your AI ideas will be organized around.
                  </p>
                </div>
                <Button type="button" onClick={handleAddPillar} variant="outline" size="sm" className="gap-1.5 text-xs">
                  <Plus className="w-3.5 h-3.5" /> Add Pillar
                </Button>
              </div>

              <div className="space-y-3">
                {pillars.map((p, idx) => (
                  <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <Input
                        placeholder="Pillar Name (e.g. Trading Education)"
                        value={p.name}
                        onChange={(e) => handlePillarChange(idx, 'name', e.target.value)}
                        className="bg-white text-xs font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemovePillar(idx)}
                        className="p-2 text-zinc-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <Textarea
                      placeholder="Brief description of what this pillar covers..."
                      value={p.description}
                      onChange={(e) => handlePillarChange(idx, 'description', e.target.value)}
                      className="bg-white text-xs"
                      rows={2}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}
      </form>
    </div>
  );
}
