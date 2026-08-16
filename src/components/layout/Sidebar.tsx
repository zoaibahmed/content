'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  Users2,
  Sparkles,
  Clapperboard,
  Send,
  CalendarDays,
  BarChart2,
  Brain,
  Sliders,
  Play,
  Zap,
} from 'lucide-react';
import { cn } from '../common/UIComponents';

const mainNav = [
  { name: 'Studio Home', href: '/dashboard', icon: LayoutGrid },
  { name: 'Video Studio', href: '/content', icon: Clapperboard },
  { name: 'Idea Generator', href: '/ideas', icon: Sparkles },
  { name: 'Creator Profiles', href: '/accounts', icon: Users2 },
  { name: 'Publishing', href: '/publishing', icon: Send },
  { name: 'Content Calendar', href: '/calendar', icon: CalendarDays },
  { name: 'Analytics', href: '/analytics', icon: BarChart2 },
  { name: 'AI Strategy', href: '/ai-insights', icon: Brain },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-white/90 dark:bg-[#0f111a]/95 backdrop-blur-2xl border-r border-zinc-200/80 dark:border-white/[0.08] flex flex-col h-screen sticky top-0 shrink-0 select-none transition-colors duration-300 z-20">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-5 border-b border-zinc-200/70 dark:border-white/[0.08]">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center text-white font-black shadow-lg shadow-indigo-500/25 group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-white text-white" />
          </div>
          <div>
            <span className="font-extrabold text-sm text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
              CreatorAI
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/60">
                PRO
              </span>
            </span>
            <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500 block -mt-0.5">
              Viral Video Engine
            </span>
          </div>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-extrabold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
          Workspace
        </div>

        {mainNav.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 group',
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20 font-bold dark:bg-indigo-600 dark:text-white'
                  : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/[0.05] hover:text-zinc-900 dark:hover:text-zinc-100'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-110',
                    isActive ? 'text-white' : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-800 dark:group-hover:text-zinc-200'
                  )}
                />
                <span>{item.name}</span>
              </div>
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Quick Launch Card */}
      <div className="p-3 border-t border-zinc-200/70 dark:border-white/[0.08]">
        <Link href="/content">
          <div className="p-3 rounded-xl bg-gradient-to-r from-indigo-500/10 via-purple-500/10 to-pink-500/10 border border-indigo-500/20 hover:border-indigo-500/40 transition-all text-xs group cursor-pointer">
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-bold text-zinc-900 dark:text-zinc-100">AI Cinema Engine</span>
            </div>
            <p className="text-[11px] text-zinc-500 dark:text-zinc-400 line-clamp-1">
              Ready to generate 1080p video
            </p>
          </div>
        </Link>
      </div>
    </aside>
  );
}
