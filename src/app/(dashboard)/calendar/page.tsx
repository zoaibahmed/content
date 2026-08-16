'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  RefreshCw,
  Share2,
  Layers,
  Zap,
  AlertTriangle,
} from 'lucide-react';
import { Card, Button, Badge, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function CalendarPage() {
  const [scheduledProjects, setScheduledProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningWorker, setRunningWorker] = useState(false);

  const fetchSchedule = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/publishing/schedule');
      const data = await res.json();
      setScheduledProjects(data.scheduledProjects || []);
    } catch {
      toast.error('Failed to load content calendar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSchedule(); }, []);

  const handleRunSchedulerWorker = async () => {
    setRunningWorker(true);
    try {
      const res = await fetch('/api/publishing/schedule', { method: 'POST' });
      const data = await res.json();
      toast.success(data.message || 'Processed background publishing queue');
      fetchSchedule();
    } catch {
      toast.error('Failed to trigger background scheduler');
    } finally {
      setRunningWorker(false);
    }
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const now = new Date();
  const monthName = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  const publishedCount = scheduledProjects.filter(p => p.status === 'PUBLISHED').length;
  const scheduledCount = scheduledProjects.filter(p => p.status !== 'PUBLISHED').length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-1.5">
            <div className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/40">
              <CalendarDays className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
            <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white tracking-tight">Content Calendar</h1>
            <Badge variant="purple">Scheduler</Badge>
          </div>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 ml-12">Automated post scheduling with account-specific timezones and posting windows.</p>
        </div>
        <div className="flex items-center gap-3 ml-12 sm:ml-0">
          <Button onClick={handleRunSchedulerWorker} variant="outline" size="sm" disabled={runningWorker} className="gap-2">
            <RefreshCw className={`w-3.5 h-3.5 ${runningWorker ? 'animate-spin' : ''}`} />
            Process Queue
          </Button>
          <Link href="/publishing">
            <Button variant="gradient" size="sm" className="gap-2">
              <Share2 className="w-4 h-4" />
              Schedule Content
            </Button>
          </Link>
        </div>
      </div>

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
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Scheduled</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">{scheduledCount}</p>
          </div>
        </Card>
        <Card className="flex items-center gap-4 p-4">
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/40">
            <Layers className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">Total Queue</p>
            <p className="text-xl font-black text-zinc-900 dark:text-white">{scheduledProjects.length}</p>
          </div>
        </Card>
      </div>

      <Card className="space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 dark:border-white/[0.08] pb-4">
          <div className="flex items-center gap-3">
            <CalendarDays className="w-5 h-5 text-indigo-500 dark:text-indigo-400" />
            <h2 className="font-bold text-base text-zinc-900 dark:text-white">{monthName}</h2>
          </div>
          <Badge variant="neutral">EST Timezone</Badge>
        </div>

        {loading ? (
          <div className="space-y-3">
            <SkeletonLoader className="h-10 w-full" />
            <SkeletonLoader className="h-64 w-full" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-7 gap-2 text-center">
              {daysOfWeek.map((day) => (
                <div key={day} className="py-2 text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider bg-zinc-50 dark:bg-white/[0.04] rounded-lg border border-zinc-200 dark:border-white/[0.08]">
                  {day}
                </div>
              ))}
            </div>

            <div className="pt-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                Scheduled & Published Items ({scheduledProjects.length})
              </h3>

              {scheduledProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-zinc-200 dark:border-white/[0.08] rounded-2xl">
                  <AlertTriangle className="w-8 h-8 text-zinc-300 dark:text-zinc-600 mb-3" />
                  <p className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">No scheduled posts yet</p>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">Go to Publishing Hub to schedule content</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {scheduledProjects.map((p) => (
                    <div key={p.id} className="group p-4 bg-zinc-50 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.06] border border-zinc-200 dark:border-white/[0.08] hover:border-zinc-300 dark:hover:border-white/[0.15] rounded-2xl space-y-3 transition-all duration-200 shadow-xs hover:shadow-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider truncate max-w-[60%]">{p.account?.name}</span>
                        <Badge variant={p.status === 'PUBLISHED' ? 'success' : 'info'}>{p.status}</Badge>
                      </div>
                      <h4 className="font-bold text-sm text-zinc-900 dark:text-white leading-snug line-clamp-2">{p.title}</h4>
                      <div className="pt-2 border-t border-zinc-200 dark:border-white/[0.08] flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 font-semibold">
                          <Clock className="w-3 h-3" />
                          {p.account?.preferredPostingTime || '09:00 AM'}
                        </span>
                        <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">{p.account?.platform}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
