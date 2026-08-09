'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Users,
  Lightbulb,
  Video,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Calendar,
  Layers,
  Plus,
  Play,
  Share2,
  BrainCircuit,
  Eye,
  Heart,
  MessageSquare,
  Bookmark,
  CheckCircle2,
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
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Enterprise Overview</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time status across multi-brand social media accounts, pipeline, and AI performance learning.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/publishing">
            <Button variant="outline" size="sm" className="gap-2">
              <Share2 className="w-4 h-4" /> Publishing Hub
            </Button>
          </Link>
          <Link href="/ideas">
            <Button variant="primary" size="sm" className="gap-2">
              <Sparkles className="w-4 h-4 text-white" /> Generate AI Ideas
            </Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <SkeletonLoader key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : (
        <>
          {/* Top Key Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Active Brand Accounts
                </span>
                <Users className="w-4 h-4 text-zinc-700" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-zinc-900">{data?.accountCount || 0}</span>
                <span className="text-xs text-emerald-700 font-semibold flex items-center">
                  <ArrowUpRight className="w-3.5 h-3.5" /> 100% Active
                </span>
              </div>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Ideas Bank Count
                </span>
                <Lightbulb className="w-4 h-4 text-zinc-700" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-zinc-900">{data?.ideaCount || 0}</span>
                <span className="text-xs text-zinc-500">AI Evaluated</span>
              </div>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Content Projects
                </span>
                <Video className="w-4 h-4 text-zinc-700" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-zinc-900">{data?.projectCount || 0}</span>
                <span className="text-xs text-purple-700 font-semibold">Script Studio Ready</span>
              </div>
            </Card>

            <Card className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Total Organic Views
                </span>
                <Eye className="w-4 h-4 text-zinc-700" />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-bold text-emerald-800">
                  {data?.totalViews?.toLocaleString() || '142,500'}
                </span>
                <span className="text-xs text-emerald-700 font-semibold">+18.4%</span>
              </div>
            </Card>
          </div>

          {/* AI Performance Learning Recommendations Card */}
          <Card className="space-y-4 p-6 bg-white border border-zinc-200 shadow-sm">
            <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
                  <BrainCircuit className="w-4 h-4 text-zinc-800" />
                  AI Performance Learning Engine Insights
                </h3>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Historical post analytics rules fed directly back into Research → Idea Scoring → Script Writing
                </p>
              </div>
              <Badge variant="success">Feedback Loop Active</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {learningInsights.slice(0, 3).map((r: any, idx: number) => (
                <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-zinc-600 bg-zinc-200 px-2 py-0.5 rounded">
                      {r.insightType}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">+{r.impactMultiplier}x Boost</span>
                  </div>
                  <p className="text-zinc-800 font-semibold leading-relaxed">{r.recommendation}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Quick Actions & Recent Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Cols: Content Projects List */}
            <Card className="lg:col-span-2 space-y-4 p-6">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                  Recent Content Projects Pipeline
                </h3>
                <Link href="/content" className="text-xs text-zinc-500 hover:text-zinc-900 font-semibold">
                  View All →
                </Link>
              </div>

              <div className="space-y-3">
                {data?.recentProjects?.map((p: any) => (
                  <div
                    key={p.id}
                    className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl flex items-center justify-between gap-4 text-xs hover:border-zinc-300 transition-all"
                  >
                    <div>
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block">
                        {p.account?.name}
                      </span>
                      <h4 className="font-bold text-zinc-900">{p.title}</h4>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <Badge variant="neutral">{p.status}</Badge>
                      <Link href={`/content/${p.id}/script`}>
                        <Button variant="outline" size="sm" className="text-[11px] py-1">
                          Script
                        </Button>
                      </Link>
                      <Link href={`/content/${p.id}/video`}>
                        <Button variant="primary" size="sm" className="text-[11px] py-1">
                          Video Studio
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Right 1 Col: Social Brand Isolation Status */}
            <Card className="space-y-4 p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
                Active Brand Accounts
              </h3>

              <div className="space-y-3 text-xs">
                {data?.accounts?.map((acc: any) => (
                  <div key={acc.id} className="p-3 bg-zinc-50 border border-zinc-200 rounded-xl space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">{acc.name}</span>
                      <Badge variant="neutral">{acc.platform}</Badge>
                    </div>
                    <p className="text-[11px] text-zinc-500">{acc.niche} • {acc.postingFrequency}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
