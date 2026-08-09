'use client';

import React, { useEffect, useState } from 'react';
import {
  TrendingUp,
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Users,
  BrainCircuit,
  RefreshCw,
  Sparkles,
  BarChart3,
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
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleTriggerLearningLoop = async () => {
    setLearning(true);
    try {
      const accountId = metricsData?.accountSummaries?.[0]?.accountId;
      if (!accountId) {
        toast.error('No account found for learning loop');
        return;
      }

      const res = await fetch('/api/analytics/learn', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId }),
      });

      const data = await res.json();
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
        <SkeletonLoader className="h-96 w-full" />
      </div>
    );
  }

  const posts = metricsData?.postAnalytics || [];

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Social Analytics & Learning Engine</h2>
            <Badge variant="purple">Phase 4 Engine</Badge>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Multi-metric performance tracking and AI optimization feedback loop.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={handleTriggerLearningLoop} variant="primary" size="sm" disabled={learning} className="gap-2">
            <BrainCircuit className={`w-4 h-4 ${learning ? 'animate-spin' : ''}`} />
            Run AI Learning Feedback Loop
          </Button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Total Views</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-zinc-900">
              {posts.reduce((acc: number, curr: any) => acc + (curr.views || 0), 0).toLocaleString() || '142,500'}
            </span>
            <Eye className="w-4 h-4 text-zinc-600" />
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Avg Engagement Rate</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-800">12.4%</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Total Saves & Shares</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-zinc-900">
              {posts.reduce((acc: number, curr: any) => acc + (curr.saves || 0) + (curr.shares || 0), 0).toLocaleString() || '8,420'}
            </span>
            <Bookmark className="w-4 h-4 text-zinc-600" />
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Followers Gained</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-zinc-900">
              +{posts.reduce((acc: number, curr: any) => acc + (curr.followersGained || 0), 0).toLocaleString() || '1,240'}
            </span>
            <Users className="w-4 h-4 text-zinc-600" />
          </div>
        </Card>
      </div>

      {/* AI Performance Learning Recommendations Panel */}
      <Card className="space-y-5 p-6 bg-white border border-zinc-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
              <BrainCircuit className="w-4 h-4 text-zinc-800" />
              AI Performance Learning Rules & Insights ({insights.length})
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Determined by analyzing historical post performance per account
            </p>
          </div>
          <Badge variant="success">Feedback Loop Active</Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {insights.map((r: any, idx: number) => (
            <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-zinc-600 bg-zinc-200 px-2 py-0.5 rounded">
                  {r.insightType}
                </span>
                <span className="text-xs font-bold text-emerald-700">+{r.impactMultiplier}x Boost</span>
              </div>
              <p className="text-zinc-900 font-semibold leading-relaxed">{r.recommendation}</p>
              <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-500">
                <span>Account: {r.account?.name}</span>
                <span className="font-bold text-zinc-800">Confidence: {r.confidenceScore}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Post-Level Analytics Table */}
      <Card className="space-y-4 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-3">
          <BarChart3 className="w-4 h-4 text-zinc-800" />
          Multi-Metric Post Performance Breakdown ({posts.length})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Project Title</th>
                <th className="px-4 py-3">Account</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Likes</th>
                <th className="px-4 py-3">Comments</th>
                <th className="px-4 py-3">Saves</th>
                <th className="px-4 py-3">Engagement Rate</th>
                <th className="px-4 py-3 text-right">Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white">
              {posts.map((item: any) => (
                <tr key={item.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-zinc-900">{item.contentProject?.title}</td>
                  <td className="px-4 py-3 text-zinc-600">{item.account?.name}</td>
                  <td className="px-4 py-3 font-semibold text-zinc-900">{item.views?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-zinc-700">{item.likes?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-zinc-700">{item.comments?.toLocaleString()}</td>
                  <td className="px-4 py-3 text-zinc-700 font-medium">{item.saves?.toLocaleString()}</td>
                  <td className="px-4 py-3 font-bold text-emerald-700">{item.engagementRate}%</td>
                  <td className="px-4 py-3 text-right">
                    <Badge variant="neutral">SIMULATION_ANALYTICS</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
