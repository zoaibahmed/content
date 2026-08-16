'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Sparkles,
  Video,
  Play,
  ArrowUpRight,
  TrendingUp,
  Users,
  Lightbulb,
  Plus,
  ArrowRight,
  Zap,
  Flame,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { Card, Button, Badge, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function DashboardOverviewPage() {
  const [data, setData] = useState<any>(null);
  const [learningInsights, setLearningInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [dashRes, learnRes] = await Promise.all([
        fetch('/api/dashboard'),
        fetch('/api/analytics/learn'),
      ]);

      const dashData = await dashRes.json();
      const learnData = await learnRes.json();

      setData(dashData);
      setLearningInsights(learnData.insights || []);
    } catch (error) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Hero Welcome & Quick Studio Launchpad */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-900/40 via-purple-900/20 to-zinc-900/30 dark:from-indigo-950/60 dark:via-purple-950/30 dark:to-[#0f111a] border border-indigo-500/20 p-8 shadow-xl">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-500/30 backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen AI Video Studio
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              Create viral talking videos from a single prompt.
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Powered by FLUX Realism, precision anatomical speech animation, and automatic scene director cuts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link href="/content">
              <Button variant="gradient" size="lg" className="gap-2 font-black shadow-xl shadow-indigo-500/20">
                <Video className="w-4 h-4" /> Start New Video
              </Button>
            </Link>
            <Link href="/ideas">
              <Button variant="outline" size="lg" className="gap-2 font-bold bg-white/70 dark:bg-white/[0.05] backdrop-blur-sm">
                <Lightbulb className="w-4 h-4 text-amber-500" /> Explore Ideas
              </Button>
            </Link>
          </div>
        </div>

        {/* Subtle Background Glow Orbs */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-indigo-500/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-purple-500/15 blur-3xl pointer-events-none" />
      </div>

      {/* Quick Launch Cards (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Link href="/content" className="group">
          <Card className="h-full p-6 space-y-4 hover:border-indigo-500/50 hover:shadow-lg dark:hover:shadow-indigo-500/5 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200/60 dark:border-indigo-800/60 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
              <Video className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center justify-between">
                <span>AI Video Studio</span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-indigo-500 transition-all" />
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Generate speech-synced video clips with custom studio sets and camera angles.
              </p>
            </div>
          </Card>
        </Link>

        <Link href="/ideas" className="group">
          <Card className="h-full p-6 space-y-4 hover:border-amber-500/50 hover:shadow-lg dark:hover:shadow-amber-500/5 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200/60 dark:border-amber-800/60 flex items-center justify-center text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center justify-between">
                <span>Viral Trend Generator</span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-amber-500 transition-all" />
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Auto-evaluate trending topics tailored specifically for your target audience.
              </p>
            </div>
          </Card>
        </Link>

        <Link href="/accounts" className="group">
          <Card className="h-full p-6 space-y-4 hover:border-purple-500/50 hover:shadow-lg dark:hover:shadow-purple-500/5 transition-all">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 dark:bg-purple-950/50 border border-purple-200/60 dark:border-purple-800/60 flex items-center justify-center text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white flex items-center justify-between">
                <span>Creator Avatars & Vault</span>
                <ArrowRight className="w-4 h-4 text-zinc-400 group-hover:translate-x-1 group-hover:text-purple-500 transition-all" />
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed">
                Configure your authentic photo likeness, neural voices, and brand aesthetics.
              </p>
            </div>
          </Card>
        </Link>
      </div>

      {/* Main Studio Data & Recent Pipeline */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonLoader key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Metrics Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
                Brand Accounts
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-zinc-900 dark:text-white">{data?.accountCount || 0}</span>
                <span className="text-xs font-bold text-emerald-500 flex items-center gap-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Ready
                </span>
              </div>
            </Card>

            <Card className="p-5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
                Idea Bank
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-zinc-900 dark:text-white">{data?.ideaCount || 0}</span>
                <span className="text-xs font-semibold text-zinc-400">Scored</span>
              </div>
            </Card>

            <Card className="p-5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
                Active Projects
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-zinc-900 dark:text-white">{data?.projectCount || 0}</span>
                <span className="text-xs font-bold text-indigo-500">Pipeline</span>
              </div>
            </Card>

            <Card className="p-5 space-y-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 block">
                Total Reach
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-emerald-500">
                  {data?.totalViews?.toLocaleString() || '142,500'}
                </span>
                <span className="text-xs font-bold text-emerald-500">+18%</span>
              </div>
            </Card>
          </div>

          {/* Recent Video Projects Studio Table */}
          <Card className="p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-4">
              <div>
                <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white">Active Video Projects</h3>
                <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5">Jump directly into script review or video rendering</p>
              </div>
              <Link href="/content" className="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline">
                View All Projects →
              </Link>
            </div>

            <div className="space-y-3">
              {data?.recentProjects?.map((p: any) => (
                <div
                  key={p.id}
                  className="p-4 rounded-2xl bg-zinc-50/70 dark:bg-[#161926] border border-zinc-200/80 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50">
                        {p.account?.name}
                      </span>
                      <span className="text-[11px] text-zinc-400 font-medium">{p.contentType}</span>
                    </div>
                    <h4 className="font-bold text-sm text-zinc-900 dark:text-white">{p.title}</h4>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link href={`/content/${p.id}/script`}>
                      <Button variant="outline" size="sm" className="text-xs gap-1.5">
                        <FileText className="w-3.5 h-3.5" /> Edit Script
                      </Button>
                    </Link>
                    <Link href={`/content/${p.id}/video`}>
                      <Button variant="primary" size="sm" className="text-xs gap-1.5 font-bold">
                        <Play className="w-3.5 h-3.5 fill-white" /> Open Studio
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
