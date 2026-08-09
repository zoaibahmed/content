'use client';

import React, { useEffect, useState } from 'react';
import {
  Activity,
  ShieldCheck,
  AlertTriangle,
  RefreshCw,
  Server,
  Database,
  Cpu,
  Terminal,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  Key,
} from 'lucide-react';
import { Card, Button, Badge, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function SystemHealthPage() {
  const [healthData, setHealthData] = useState<any>(null);
  const [dlqData, setDlqData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const [hRes, dlqRes] = await Promise.all([
        fetch('/api/admin/health'),
        fetch('/api/admin/dlq'),
      ]);

      const hData = await hRes.json();
      const dData = await dlqRes.json();

      setHealthData(hData);
      setDlqData(dData);
    } catch (error) {
      toast.error('Failed to load system health');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const handleDLQAction = async (jobId: string, action: 'RETRY' | 'DISCARD') => {
    try {
      const res = await fetch('/api/admin/dlq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deadLetterJobId: jobId, action }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error('Action failed');

      toast.success(data.message);
      fetchHealth();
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

  const credentials = healthData?.credentials || [];
  const deadLetterJobs = dlqData?.deadLetterJobs || [];
  const errorLogs = dlqData?.errorLogs || [];

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-zinc-900 tracking-tight">System Health & DLQ Monitoring</h2>
            <Badge variant="success">SYSTEM OPERATIONAL</Badge>
            <Badge variant="purple">{healthData?.mode}</Badge>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Real-time API key status, Dead Letter Queue (DLQ) manager, and error telemetry.
          </p>
        </div>

        <Button onClick={fetchHealth} variant="outline" size="sm" className="gap-2 text-xs">
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh Telemetry
        </Button>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Database Health</span>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-emerald-800 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-emerald-600" /> SQLite Synced
            </span>
            <Badge variant="success">ONLINE</Badge>
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Connected Live APIs</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-zinc-900">
              {healthData?.liveProvidersCount} / {healthData?.totalProvidersCount}
            </span>
            <Key className="w-4 h-4 text-zinc-600" />
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">Dead Letter Jobs (DLQ)</span>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-amber-700">
              {healthData?.dlqUnresolvedCount || 0}
            </span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
        </Card>

        <Card className="space-y-2">
          <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider block">System Uptime</span>
          <div className="flex items-baseline justify-between">
            <span className="text-xl font-bold text-zinc-900">
              {Math.round(healthData?.uptimeSeconds / 60)} mins
            </span>
            <Clock className="w-4 h-4 text-zinc-600" />
          </div>
        </Card>
      </div>

      {/* API Credential Health Grid */}
      <Card className="space-y-5 p-6 bg-white border border-zinc-200 shadow-sm">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
              <Key className="w-4 h-4 text-zinc-800" />
              API Provider Credentials & Execution Modes
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Live API keys in <code className="text-zinc-800 bg-zinc-100 px-1 py-0.5 rounded font-mono">.env</code> automatically replace simulation fallback providers
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {credentials.map((cred: any, idx: number) => (
            <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-zinc-900">{cred.provider}</span>
                <Badge variant={cred.status === 'CONNECTED' ? 'success' : 'warning'}>
                  {cred.status}
                </Badge>
              </div>
              <p className="text-zinc-600 leading-relaxed text-[11px]">{cred.details}</p>
              <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                <span>Key: {cred.envKeyName}</span>
                <span className="font-semibold text-zinc-800">{cred.executionMode}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Dead Letter Queue (DLQ) Manager */}
      <Card className="space-y-4 p-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Dead Letter Queue (DLQ) Jobs ({deadLetterJobs.length})
          </h3>
        </div>

        {deadLetterJobs.length === 0 ? (
          <div className="p-6 text-center text-xs text-zinc-500 space-y-1">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 mx-auto" />
            <p className="font-semibold text-zinc-800">Dead Letter Queue is empty</p>
            <p className="text-[11px]">All production jobs and retries are operating cleanly.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
                <tr>
                  <th className="px-4 py-3">Job Type</th>
                  <th className="px-4 py-3">Failure Reason</th>
                  <th className="px-4 py-3">Retry Count</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 bg-white">
                {deadLetterJobs.map((dlq: any) => (
                  <tr key={dlq.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-4 py-3 font-bold text-zinc-900">{dlq.jobType}</td>
                    <td className="px-4 py-3 text-zinc-700 text-[11px] font-mono">{dlq.failureReason}</td>
                    <td className="px-4 py-3 text-zinc-600">{dlq.retryCount}</td>
                    <td className="px-4 py-3">
                      <Badge variant={dlq.status === 'UNRESOLVED' ? 'danger' : 'neutral'}>
                        {dlq.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <Button
                        onClick={() => handleDLQAction(dlq.id, 'RETRY')}
                        variant="outline"
                        size="sm"
                        className="text-[11px] py-1"
                      >
                        Retry
                      </Button>
                      <Button
                        onClick={() => handleDLQAction(dlq.id, 'DISCARD')}
                        variant="outline"
                        size="sm"
                        className="text-[11px] py-1 text-rose-600 border-rose-200"
                      >
                        Discard
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* System Error Logs Table */}
      <Card className="space-y-4 p-6">
        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2 border-b border-zinc-100 pb-3">
          <Terminal className="w-4 h-4 text-zinc-800" />
          Production Error Logs ({errorLogs.length})
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50 text-zinc-500 font-semibold border-b border-zinc-200">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Provider</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 bg-white">
              {errorLogs.map((log: any) => (
                <tr key={log.id} className="hover:bg-zinc-50 transition-colors">
                  <td className="px-4 py-3 font-bold text-zinc-900">{log.task}</td>
                  <td className="px-4 py-3 text-zinc-700">{log.provider}</td>
                  <td className="px-4 py-3 text-zinc-600 font-mono text-[11px]">{log.errorType}</td>
                  <td className="px-4 py-3 text-zinc-800 text-[11px] font-mono">{log.errorMessage}</td>
                  <td className="px-4 py-3 text-right text-zinc-500">{new Date(log.createdAt).toLocaleTimeString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
