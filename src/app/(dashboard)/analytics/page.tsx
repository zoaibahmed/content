'use client';

import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Eye,
  Heart,
  Bookmark,
  Users,
  BrainCircuit,
  RefreshCw,
  BarChart3,
  Sparkles,
  Target,
} from 'lucide-react';
import { Card, Button, Badge, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function AnalyticsPage() {
  const [metricsData, setMetricsData] = useState<any>(null);
  const [insights, setInsights] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [learning, setLearning] = useState(false);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const [metRes, learnRes] = await Promise.all([
        fetch('/api/analytics/metrics'),
        fetch('/api/analytics/learn'),
      ]);
      const metData = await metRes.json();
      const learnData = await learnRes.json();
      setMetricsData(metData);
      setInsights(learnData.insights || []);
    } catch {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnalytics(); }, []);

  const handleTriggerLearningLoop = async () => {
    setLearning(true);
    try {
      const accountId = metricsData?.accountSummaries?.[0]?.accountId;
      if (!accountId) { toast.error('No account found for learning loop'); return; }
      const res = await fetch('/api/analytics/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      });
      if (!res.ok) throw new Error('Failed to run learning engine');
      toast.success('AI Learning Feedback Loop executed! Updated idea scoring weights.');
      fetchAnalytics();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLearning(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonLoader className="h-12 w-1/3" />
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => <SkeletonLoader key={i} className="h-28" />)}
        </div>
        <SkeletonLoader className="h-64 w-full" />
      </div>
    );
  }

  const posts = metricsData?.postAnalytics || [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/40">
              <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Analytics</h1>
            <Badge variant="success">Phase 4 Engine</Badge>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 ml-12">Multi-metric performance tracking and AI optimization feedback loop.</p>
        </div>
        <Button onClick={handleTriggerLearningLoop} variant="gradient" size="sm" disabled={learning} className="gap-2 ml-12 sm:ml-0">
          <BrainCircuit className={`w-4 h-4 ${learning ? 'animate-spin' : ''}`} />
          Run AI Learning Loop
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Views', value: posts.reduce((a: number, c: any) => a + (c.views || 0), 0).toLocaleString() || '142,500', icon: Eye, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/40' },
          { label: 'Avg Engagement', value: '12.4%', icon: TrendingUp, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/40' },
          { label: 'Saves & Shares', value: posts.reduce((a: number, c: any) => a + (c.saves || 0) + (c.shares || 0), 0).toLocaleString() || '8,420', icon: Bookmark, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/40' },
          { label: 'Followers Gained', value: `+${posts.reduce((a: number, c: any) => a + (c.followersGained || 0), 0).toLocaleString() || '1,240'}`, icon: Users, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800/40' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="p-5 space-y-3">
            <div className={`p-2.5 rounded-xl border w-fit ${bg}`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">{label}</p>
              <p className="text-2xl font-black text-zinc-900 dark:text-white mt-0.5">{value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* AI Insights Panel */}
      <Card className="space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-4">
          <div>
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              AI Performance Learning Rules ({insights.length})
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">Determined by analyzing historical post performance per account</p>
          </div>
          <Badge variant="success">Feedback Loop Active</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.length === 0 ? (
            <div className="col-span-3 flex items-center justify-center py-12 border border-dashed border-zinc-200 dark:border-white/[0.08] rounded-2xl">
              <div className="text-center">
                <Sparkles className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mx-auto mb-2" />
                <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">No insights yet - run the Learning Loop to generate AI rules</p>
              </div>
            </div>
          ) : insights.map((r: any, idx: number) => (
            <div key={idx} className="p-4 bg-zinc-50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.08] rounded-2xl space-y-2 transition-all duration-200">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase text-zinc-500 dark:text-zinc-400 bg-zinc-200 dark:bg-white/[0.08] px-2 py-0.5 rounded-full">
                  {r.insightType}
                </span>
                <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">+{r.impactMultiplier}x Boost</span>
              </div>
              <p className="text-xs text-zinc-900 dark:text-zinc-100 font-semibold leading-relaxed">{r.recommendation}</p>
              <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
                <span>{r.account?.name}</span>
                <span className="font-bold text-zinc-800 dark:text-zinc-200">Confidence: {r.confidenceScore}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Post Performance Table */}
      <Card className="space-y-4">
        <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-white/[0.08] pb-4">
          <Target className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
          Multi-Metric Post Performance ({posts.length})
        </h2>
        <div className="overflow-x-auto rounded-xl">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                {['Project Title', 'Account', 'Views', 'Likes', 'Comments', 'Saves', 'Eng. Rate', 'Mode'].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-white/[0.03] first:rounded-tl-xl last:rounded-tr-xl">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
              {posts.map((item: any) => (
                <tr key={item.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors group">
                  <td className="px-4 py-3.5 font-bold text-zinc-900 dark:text-white">{item.contentProject?.title}</td>
                  <td className="px-4 py-3.5 text-zinc-500 dark:text-zinc-400">{item.account?.name}</td>
                  <td className="px-4 py-3.5 font-semibold text-zinc-800 dark:text-zinc-200">{item.views?.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-400">{item.likes?.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-400">{item.comments?.toLocaleString()}</td>
                  <td className="px-4 py-3.5 text-zinc-600 dark:text-zinc-400">{item.saves?.toLocaleString()}</td>
                  <td className="px-4 py-3.5 font-black text-emerald-600 dark:text-emerald-400">{item.engagementRate}%</td>
                  <td className="px-4 py-3.5"><Badge variant="neutral">SIM</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
          {posts.length === 0 && (
            <div className="text-center py-12 text-zinc-400 dark:text-zinc-500 text-sm">No analytics data yet.</div>
          )}
        </div>
      </Card>
    </div>
  );
}
