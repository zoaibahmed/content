'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Bell, LogOut, User, CheckCircle2, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard Overview',
  '/accounts': 'Social Media Accounts',
  '/ideas': 'Content Ideas Pipeline',
  '/content': 'Content Projects & Production',
  '/calendar': 'Content Calendar',
  '/analytics': 'Performance Analytics',
  '/ai-insights': 'AI Insights & Strategy',
  '/settings': 'Application Settings',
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

  const title =
    Object.keys(pageTitles).find((key) => pathname.startsWith(key))
      ? pageTitles[Object.keys(pageTitles).find((key) => pathname.startsWith(key))!]
      : 'Dashboard';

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
    <header className="h-16 bg-white border-b border-zinc-200 px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs">
      {/* Page Title */}
      <div>
        <h1 className="text-lg font-bold text-zinc-900 tracking-tight">{title}</h1>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors relative"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-zinc-200 shadow-lg py-2 z-50">
              <div className="px-4 py-2 border-b border-zinc-100 flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-900">Notifications</span>
                <span className="text-[10px] text-zinc-500 bg-zinc-100 px-2 py-0.5 rounded-full">
                  System
                </span>
              </div>
              <div className="divide-y divide-zinc-100">
                <div className="px-4 py-3 text-xs hover:bg-zinc-50 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-zinc-900">Phase 1 Initialized</p>
                    <p className="text-zinc-500 mt-0.5">Database schema and multi-account system ready.</p>
                  </div>
                </div>
                <div className="px-4 py-3 text-xs hover:bg-zinc-50 flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-zinc-900">Automation Settings Saved</p>
                    <p className="text-zinc-500 mt-0.5">Default account rules configured.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="h-6 w-px bg-zinc-200" />

        {/* User Profile */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 p-1.5 rounded-lg hover:bg-zinc-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center font-bold text-xs">
              {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-semibold text-zinc-900 leading-none">
                {user?.name || 'Administrator'}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-none">
                {user?.email || 'admin@contentauto.com'}
              </p>
            </div>
            <ChevronDown className="w-4 h-4 text-zinc-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-zinc-200 shadow-lg py-1.5 z-50">
              <div className="px-4 py-2 border-b border-zinc-100">
                <p className="text-xs font-semibold text-zinc-900">{user?.name || 'Admin User'}</p>
                <p className="text-xs text-zinc-500 truncate">{user?.email || 'admin@contentauto.com'}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-rose-600 hover:bg-rose-50 font-medium transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Log out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
