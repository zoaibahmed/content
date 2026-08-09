'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Zap,
  BrainCircuit,
  Target,
  CheckCircle2,
  DollarSign,
  Cpu,
  History,
  AlertCircle,
  RefreshCw,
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
    } catch (error) {
      toast.error('Failed to load AI logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">AI Content Intelligence & Cost Telemetry</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Monitor AI request logs, model tier cost control, token usage, and strategy metrics.
          </p>
        </div>
        <Button onClick={fetchLogs} variant="outline" size="sm" className="gap-2">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh Telemetry
        </Button>
      </div>

      {loading ? (
        <SkeletonLoader className="h-64 w-full" />
      ) : (
        <>
          {/* AI Cost Telemetry Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Total AI Requests
              </span>
              <span className="text-2xl font-bold text-zinc-900">
                {logsData?.totalRequests || 0}
              </span>
            </Card>

            <Card className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Prompt Tokens
              </span>
              <span className="text-2xl font-bold text-zinc-900">
                {logsData?.totalPromptTokens?.toLocaleString() || 0}
              </span>
            </Card>

            <Card className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Completion Tokens
              </span>
              <span className="text-2xl font-bold text-zinc-900">
                {logsData?.totalCompletionTokens?.toLocaleString() || 0}
              </span>
            </Card>

            <Card className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">
                Est. AI Cost ($)
              </span>
              <span className="text-2xl font-bold text-emerald-700">
                ${logsData?.totalEstimatedCost || '0.0000'}
              </span>
            </Card>
          </div>

          {/* AI Architecture Strategy Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="space-y-3">
              <div className="p-2 bg-zinc-100 rounded-lg text-zinc-900 w-fit">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Model Tiering Architecture</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Cheap models (<code className="text-zinc-800 bg-zinc-100 px-1">gpt-4o-mini</code>) are used for research classification and scoring. Strong models (<code className="text-zinc-800 bg-zinc-100 px-1">gpt-4o</code>) are reserved for script writing and strategy.
              </p>
            </Card>

            <Card className="space-y-3">
              <div className="p-2 bg-zinc-100 rounded-lg text-zinc-900 w-fit">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">AI Idea Improvement Loop</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Ideas scoring below 70 automatically undergo strategic AI revision (up to 3 attempts) before being committed to your pipeline.
              </p>
            </Card>

            <Card className="space-y-3">
              <div className="p-2 bg-zinc-100 rounded-lg text-zinc-900 w-fit">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-zinc-900">Account Brand Isolation</h3>
              <p className="text-xs text-zinc-500 leading-relaxed">
                All prompts dynamically inject account-specific niche, audience, content tone, and pillars. Brand A and Brand B are strictly isolated.
              </p>
            </Card>
          </div>

          {/* AI Request Logs Table */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-zinc-900 uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-zinc-700" />
              Internal AI Request Logs ({logsData?.logs?.length || 0})
            </h3>

            <Card className="p-0 overflow-hidden border border-zinc-200">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
                    <tr>
                      <th className="px-5 py-3">Task</th>
                      <th className="px-5 py-3">Provider / Model</th>
                      <th className="px-5 py-3">Tokens (P / C)</th>
                      <th className="px-5 py-3">Cost</th>
                      <th className="px-5 py-3">Duration</th>
                      <th className="px-5 py-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-200 bg-white">
                    {logsData?.logs?.map((log: any) => (
                      <tr key={log.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-5 py-3.5 font-bold text-zinc-900">{log.task}</td>
                        <td className="px-5 py-3.5 text-zinc-700">
                          <span className="font-semibold block">{log.provider}</span>
                          <span className="text-[11px] text-zinc-400">{log.model}</span>
                        </td>
                        <td className="px-5 py-3.5 text-zinc-600 font-mono">
                          {log.promptTokens} / {log.completionTokens}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-zinc-900">
                          ${log.estimatedCost?.toFixed(5)}
                        </td>
                        <td className="px-5 py-3.5 text-zinc-600">{log.durationMs}ms</td>
                        <td className="px-5 py-3.5 text-right">
                          <Badge variant={log.status === 'SUCCESS' ? 'success' : 'danger'}>
                            {log.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
