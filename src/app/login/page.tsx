'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, Lock, Mail, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button, Input, Card } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@contentauto.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      toast.success('Authenticated successfully');
      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Invalid email or password');
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 flex items-center justify-center text-white mb-3 shadow-sm border border-zinc-800">
            <Bot className="w-7 h-7" />
          </div>
          <h1 className="text-xl font-bold text-zinc-900 tracking-tight">
            AI Content Automation
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Enterprise Social Media Management Platform
          </p>
        </div>

        {/* Login Card */}
        <Card className="p-8 border border-zinc-200 shadow-sm bg-white rounded-xl">
          <div className="mb-6">
            <h2 className="text-base font-semibold text-zinc-900">Sign in to your account</h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Enter your credentials to access the workspace
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@contentauto.com"
              />
            </div>

            <div>
              <Input
                label="Password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full justify-center mt-2"
              disabled={loading}
            >
              {loading ? (
                'Signing in...'
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          {/* Seed Info Box */}
          <div className="mt-6 p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-600">
            <div className="flex items-center gap-1.5 font-semibold text-zinc-800 mb-1">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Default Credentials (Seeded):
            </div>
            <p className="text-[11px] text-zinc-500">Email: <code className="text-zinc-800 bg-zinc-200 px-1 rounded">admin@contentauto.com</code></p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Password: <code className="text-zinc-800 bg-zinc-200 px-1 rounded">password123</code></p>
          </div>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-zinc-400 mt-8">
          Phase 1 Foundation • Multi-Tenant Social Automation Architecture
        </p>
      </div>
    </div>
  );
}
