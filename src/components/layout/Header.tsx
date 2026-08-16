'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Bell,
  LogOut,
  Sparkles,
  ChevronDown,
  Plus,
  Zap,
  CheckCircle2,
  Video,
} from 'lucide-react';
import { toast } from 'sonner';
import { ThemeToggle } from '../theme/ThemeToggle';
import { Button } from '../common/UIComponents';

const pageTitles: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': { title: 'Studio Overview', subtitle: 'Live status across all video projects & viral trends' },
  '/accounts': { title: 'Creator Profiles', subtitle: 'Manage brand identity, avatars, and voice presets' },
  '/ideas': { title: 'Viral Idea Hub', subtitle: 'Discover high-engagement video concepts evaluated by AI' },
  '/content': { title: 'Video Production Studio', subtitle: 'Transform scripts into finished 1080p talking videos' },
  '/calendar': { title: 'Content Schedule', subtitle: 'Automated multi-platform publishing timeline' },
  '/analytics': { title: 'Audience & Growth', subtitle: 'Track views, engagement, and algorithmic retention' },
  '/ai-insights': { title: 'AI Strategy & Advice', subtitle: 'Data-driven recommendations to maximize reach' },
  '/settings': { title: 'Platform Settings', subtitle: 'API keys, rendering presets, and account configurations' },
};

export function Header() {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) setUser(data.user);
      })
      .catch(() => {});
  }, []);

  const pageInfo = Object.keys(pageTitles).find((key) => pathname.startsWith(key))
    ? pageTitles[Object.keys(pageTitles).find((key) => pathname.startsWith(key))!]
    : { title: 'Creator Studio', subtitle: 'AI video generation platform' };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      toast.success('Logged out successfully');
      router.push('/login');
      router.refresh();
    } catch (error) {
      toast.error('Logout failed');
    }
  };

  return (
    <header className="h-16 bg-white/80 dark:bg-[#0f111a]/80 backdrop-blur-xl border-b border-zinc-200/80 dark:border-white/[0.08] px-8 flex items-center justify-between sticky top-0 z-30 transition-colors duration-300">
      {/* Page Title & Breadcrumb */}
      <div>
        <h1 className="text-base font-extrabold text-zinc-900 dark:text-white tracking-tight leading-tight">
          {pageInfo.title}
        </h1>
        <p className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium hidden sm:block">
          {pageInfo.subtitle}
        </p>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Quick Action Button */}
        <Link href="/content" className="hidden sm:block">
          <Button variant="primary" size="sm" className="gap-1.5 shadow-sm">
            <Plus className="w-3.5 h-3.5" />
            <span>Create Video</span>
          </Button>
        </Link>

        {/* Theme Switcher */}
        <ThemeToggle />

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-xl text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/[0.06] border border-transparent dark:border-transparent transition-all relative"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#0f111a]" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#13151f] rounded-2xl border border-zinc-200 dark:border-white/[0.08] shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-white/[0.08] flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900 dark:text-white">Recent Updates</span>
                <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold uppercase">Live</span>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-white/[0.06]">
                <div className="px-4 py-3 text-xs hover:bg-zinc-50 dark:hover:bg-white/[0.03] flex items-start gap-2.5 transition-colors">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-zinc-900 dark:text-zinc-100">AI Video Engine Ready</p>
                    <p className="text-zinc-500 dark:text-zinc-400 mt-0.5 text-[11px]">FLUX Realism & Lip Sync engines active.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="h-4 w-px bg-zinc-200 dark:bg-white/[0.08]" />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2.5 p-1 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/[0.06] transition-all"
          >
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 text-white flex items-center justify-center font-black text-xs shadow-md shadow-indigo-500/20">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-bold text-zinc-900 dark:text-white leading-none">
                {user?.name || 'Creator'}
              </p>
              <p className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 leading-none">
                {user?.email || 'admin@contentauto.com'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#13151f] rounded-2xl border border-zinc-200 dark:border-white/[0.08] shadow-2xl py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
              <div className="px-4 py-2.5 border-b border-zinc-100 dark:border-white/[0.08]">
                <p className="text-xs font-bold text-zinc-900 dark:text-white">{user?.name || 'Creator User'}</p>
                <p className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate mt-0.5">{user?.email || 'admin@contentauto.com'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-semibold transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
