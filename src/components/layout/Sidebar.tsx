'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  Lightbulb,
  FileVideo,
  Calendar as CalendarIcon,
  BarChart3,
  Sparkles,
  Settings,
  Bot,
  Share2,
  Activity,
} from 'lucide-react';
import { cn } from '../common/UIComponents';

const navItems = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Accounts', href: '/accounts', icon: Users },
  { name: 'Ideas', href: '/ideas', icon: Lightbulb },
  { name: 'Content', href: '/content', icon: FileVideo },
  { name: 'Publishing', href: '/publishing', icon: Share2 },
  { name: 'Calendar', href: '/calendar', icon: CalendarIcon },
  { name: 'Analytics', href: '/analytics', icon: BarChart3 },
  { name: 'AI Insights', href: '/ai-insights', icon: Sparkles },
  { name: 'System Health', href: '/system-health', icon: Activity },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col h-screen sticky top-0 shrink-0 select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-zinc-200">
        <div className="w-9 h-9 rounded-lg bg-zinc-900 flex items-center justify-center text-white font-bold">
          <Bot className="w-5 h-5 text-white" />
        </div>
        <div>
          <span className="font-bold text-sm text-zinc-900 tracking-tight block">
            Content AI
          </span>
          <span className="text-[10px] uppercase font-semibold text-zinc-500 tracking-wider block">
            SaaS Platform
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
          Main Navigation
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              )}
            >
              <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-zinc-500')} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-zinc-200 bg-zinc-50/50">
        <div className="p-3 bg-white border border-zinc-200 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-zinc-700">Phase 5 Production</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            End-to-End Autonomous AI Loop
          </p>
        </div>
      </div>
    </aside>
  );
}
