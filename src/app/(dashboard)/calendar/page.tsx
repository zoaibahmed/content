'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Plus,
  Share2,
  RefreshCw,
  Send,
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
    } catch (error) {
      toast.error('Failed to load content calendar');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleRunSchedulerWorker = async () => {
    setRunningWorker(true);
    try {
      const res = await fetch('/api/publishing/schedule', { method: 'POST' });
      const data = await res.json();
      toast.success(data.message || 'Processed background publishing queue');
      fetchSchedule();
    } catch (error) {
      toast.error('Failed to trigger background scheduler');
    } finally {
      setRunningWorker(false);
    }
  };

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Interactive Content Calendar</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Automated schedule manager enforcing account-specific timezones & preferred posting hours.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={handleRunSchedulerWorker} variant="outline" size="sm" disabled={runningWorker} className="gap-2 text-xs">
            <RefreshCw className={`w-3.5 h-3.5 ${runningWorker ? 'animate-spin' : ''}`} />
            Process Scheduled Queue
          </Button>
          <Link href="/publishing">
            <Button variant="primary" size="sm" className="gap-2">
              <Share2 className="w-4 h-4" /> Schedule New Content
            </Button>
          </Link>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <Card className="space-y-6 p-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <div className="flex items-center gap-3">
            <CalendarIcon className="w-5 h-5 text-zinc-800" />
            <h3 className="font-bold text-sm text-zinc-900">August 2026 Scheduled Horizon</h3>
          </div>
          <Badge variant="neutral">Timezone: America/New_York (EST)</Badge>
        </div>

        {loading ? (
          <SkeletonLoader className="h-96 w-full" />
        ) : (
          <div className="space-y-4">
            {/* Days header */}
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-zinc-500 uppercase tracking-wider">
              {daysOfWeek.map((day) => (
                <div key={day} className="py-2 bg-zinc-50 rounded-lg border border-zinc-200">
                  {day}
                </div>
              ))}
            </div>

            {/* Scheduled Posts Queue Cards */}
            <div className="space-y-3 pt-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                Scheduled & Recently Published Items ({scheduledProjects.length})
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scheduledProjects.map((p) => (
                  <div key={p.id} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-3 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-500 uppercase">{p.account?.name}</span>
                      <Badge variant={p.status === 'PUBLISHED' ? 'success' : 'info'}>{p.status}</Badge>
                    </div>

                    <h5 className="font-bold text-zinc-900 leading-snug">{p.title}</h5>

                    <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-600">
                      <span className="flex items-center gap-1 font-semibold">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        {p.account?.preferredPostingTime || '09:00 AM EST'}
                      </span>
                      <span className="font-mono text-zinc-500">{p.account?.platform}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
