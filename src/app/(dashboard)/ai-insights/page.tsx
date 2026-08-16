'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Zap,
  BrainCircuit,
  Target,
  DollarSign,
  History,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import { Card, Badge, Button, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function AIInsightsPage() {
  const [logsData, setLogsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/logs');
      const data = await res.json();
      setLogsData(data);
    } catch {
      toast.error('Failed to load AI logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchLogs(); }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-2 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-200 dark:border-violet-800/40">
              <BrainCircuit className="w-5 h-5 text-violet-600 dark:text-violet-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">AI Strategy & Telemetry</h1>
            <Badge variant="purple">Intelligence</Badge>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 ml-12">Monitor AI request logs, model tier cost control, token usage, and strategy insights.</p>
        </div>
        <Button onClick={fetchLogs} variant="outline" size="sm" className="gap-2 ml-12 sm:ml-0">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh Telemetry
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonLoader key={i} className="h-28" />)}
          </div>
          <SkeletonLoader className="h-64 w-full" />
        </div>
      ) : (
        <>
          {/* KPI Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Total AI Requests', value: logsData?.totalRequests || 0, icon: Cpu, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-800/40' },
              { label: 'Prompt Tokens', value: (logsData?.totalPromptTokens || 0).toLocaleString(), icon: Sparkles, color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/40' },
              { label: 'Completion Tokens', value: (logsData?.totalCompletionTokens || 0).toLocaleString(), icon: Zap, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/40' },
              { label: 'Est. AI Cost', value: `$${logsData?.totalEstimatedCost || '0.0000'}`, icon: DollarSign, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/40' },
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

          {/* AI Architecture Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: BrainCircuit,
                title: 'Model Tiering Architecture',
                desc: 'Cheap models (gpt-4o-mini) handle research classification and scoring. Strong models (gpt-4o) are reserved for script writing and strategy generation.',
                badge: 'Cost Optimized',
                badgeVariant: 'success' as const,
                iconBg: 'bg-violet-50 dark:bg-violet-950/40 border-violet-200 dark:border-violet-800/40',
                iconColor: 'text-violet-600 dark:text-violet-400',
              },
              {
                icon: Zap,
                title: 'AI Idea Improvement Loop',
                desc: 'Ideas scoring below 70 automatically undergo strategic AI revision (up to 3 attempts) before being committed to your production pipeline.',
                badge: 'Auto-Revision',
                badgeVariant: 'warning' as const,
                iconBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/40',
                iconColor: 'text-amber-600 dark:text-amber-400',
              },
              {
                icon: Target,
                title: 'Account Brand Isolation',
                desc: 'All prompts dynamically inject account-specific niche, audience, content tone, and brand pillars. Brand A and Brand B are strictly isolated.',
                badge: 'Brand Safe',
                badgeVariant: 'info' as const,
                iconBg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800/40',
                iconColor: 'text-sky-600 dark:text-sky-400',
              },
            ].map(({ icon: Icon, title, desc, badge, badgeVariant, iconBg, iconColor }) => (
              <Card key={title} className="space-y-4 p-5">
                <div className="flex items-start justify-between">
                  <div className={`p-2.5 rounded-xl border ${iconBg}`}>
                    <Icon className={`w-5 h-5 ${iconColor}`} />
                  </div>
                  <Badge variant={badgeVariant}>{badge}</Badge>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-white mb-1">{title}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">{desc}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* AI Request Logs Table */}
          <Card className="space-y-4">
            <h2 className="text-sm font-bold text-zinc-900 dark:text-white flex items-center gap-2 border-b border-zinc-100 dark:border-white/[0.08] pb-4">
              <History className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
              Internal AI Request Logs ({logsData?.logs?.length || 0})
            </h2>

            <div className="overflow-x-auto rounded-xl">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-white/[0.08]">
                    {['Task', 'Provider / Model', 'Tokens (P/C)', 'Cost', 'Duration', 'Status'].map(h => (
                      <th key={h} className="px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50 dark:bg-white/[0.03]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                  {logsData?.logs?.map((log: any) => (
                    <tr key={log.id} className="hover:bg-zinc-50 dark:hover:bg-white/[0.03] transition-colors">
                      <td className="px-5 py-3.5 font-bold text-zinc-900 dark:text-white">{log.task}</td>
                      <td className="px-5 py-3.5">
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">{log.provider}</span>
                        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">{log.model}</span>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-600 dark:text-zinc-400 font-mono">{log.promptTokens} / {log.completionTokens}</td>
                      <td className="px-5 py-3.5 font-semibold text-zinc-900 dark:text-zinc-100">${log.estimatedCost?.toFixed(5)}</td>
                      <td className="px-5 py-3.5 text-zinc-500 dark:text-zinc-400">{log.durationMs}ms</td>
                      <td className="px-5 py-3.5">
                        <Badge variant={log.status === 'SUCCESS' ? 'success' : 'danger'}>{log.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {(!logsData?.logs || logsData.logs.length === 0) && (
                <div className="text-center py-12 text-zinc-400 dark:text-zinc-500 text-sm">No AI request logs yet.</div>
              )}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
