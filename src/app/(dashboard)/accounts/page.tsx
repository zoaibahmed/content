'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Plus,
  Search,
  Users,
  Settings,
  Trash2,
  Edit3,
  ExternalLink,
  CheckCircle,
  XCircle,
  Instagram,
  Youtube,
  Video as TikTokIcon,
  Globe,
} from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Select,
  Badge,
  Modal,
  EmptyState,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function AccountsPage() {
  const router = useRouter();
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPlatform, setFilterPlatform] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    platform: 'Instagram',
    username: '',
    niche: '',
    targetAudience: '',
    language: 'English',
    country: 'United States',
    contentTone: 'Professional',
    contentStyle: 'Educational',
    postingFrequency: 'Daily',
    preferredPostingTime: '09:00 AM',
    automationMode: 'REVIEW',
  });

  const fetchAccounts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/accounts');
      if (res.status === 401) {
        toast.error('Session expired. Please log in.');
        router.push('/login');
        return;
      }
      const data = await res.json();
      if (res.ok) setAccounts(data.accounts || []);
    } catch (error) {
      toast.error('Failed to load accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const res = await fetch('/api/accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.status === 401) {
        toast.error('Session expired. Please log in.');
        router.push('/login');
        return;
      }

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || 'Failed to create account');

      toast.success('Account added successfully!');
      setIsModalOpen(false);
      setFormData({
        name: '',
        platform: 'Instagram',
        username: '',
        niche: '',
        targetAudience: '',
        language: 'English',
        country: 'United States',
        contentTone: 'Professional',
        contentStyle: 'Educational',
        postingFrequency: 'Daily',
        preferredPostingTime: '09:00 AM',
        automationMode: 'REVIEW',
      });
      fetchAccounts();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAccount = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) return;

    try {
      const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error('Failed to delete account');
      toast.success(`Account "${name}" deleted`);
      fetchAccounts();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleToggleEnable = async (account: any) => {
    try {
      const res = await fetch(`/api/accounts/${account.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: !account.isEnabled }),
      });
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      if (!res.ok) throw new Error('Failed to update account state');
      toast.success(`Account ${!account.isEnabled ? 'enabled' : 'disabled'}`);
      fetchAccounts();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredAccounts = accounts.filter((acc) => {
    const matchesSearch =
      acc.name.toLowerCase().includes(search.toLowerCase()) ||
      acc.username.toLowerCase().includes(search.toLowerCase()) ||
      acc.niche.toLowerCase().includes(search.toLowerCase());
    const matchesPlatform = filterPlatform === 'ALL' || acc.platform === filterPlatform;
    return matchesSearch && matchesPlatform;
  });

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'Instagram':
        return <Instagram className="w-4 h-4 text-zinc-900" />;
      case 'YouTube':
        return <Youtube className="w-4 h-4 text-zinc-900" />;
      case 'TikTok':
        return <TikTokIcon className="w-4 h-4 text-zinc-900" />;
      default:
        return <Globe className="w-4 h-4 text-zinc-900" />;
    }
  };

  const getAutomationBadge = (mode: string) => {
    switch (mode) {
      case 'AUTO':
        return <Badge variant="success">AUTO</Badge>;
      case 'REVIEW':
        return <Badge variant="warning">REVIEW</Badge>;
      case 'MANUAL':
        return <Badge variant="neutral">MANUAL</Badge>;
      default:
        return <Badge variant="default">{mode}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Social Media Accounts</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage multi-platform brand profiles, automation rules, and content preferences.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm">
          <Plus className="w-4 h-4" /> Add Account
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Search accounts, niche, or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-semibold text-zinc-500 shrink-0">Platform:</label>
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
          >
            <option value="ALL">All Platforms</option>
            <option value="Instagram">Instagram</option>
            <option value="YouTube">YouTube</option>
            <option value="TikTok">TikTok</option>
            <option value="Facebook">Facebook</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Twitter">Twitter / X</option>
          </select>
        </div>
      </div>

      {/* Accounts Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonLoader key={i} className="h-64 w-full" />
          ))}
        </div>
      ) : filteredAccounts.length === 0 ? (
        <EmptyState
          title="No accounts found"
          description="Add your first social media account to get started with content automation."
          action={
            <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm">
              <Plus className="w-4 h-4" /> Add First Account
            </Button>
          }
          icon={Users}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAccounts.map((account) => (
            <Card
              key={account.id}
              className="flex flex-col justify-between hover:border-zinc-300 transition-all space-y-5"
            >
              {/* Account Card Header */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center font-bold text-zinc-800">
                      {account.name.charAt(0)}
                    </div>
                    <div>
                      <Link
                        href={`/accounts/${account.id}`}
                        className="font-bold text-sm text-zinc-900 hover:underline block leading-snug"
                      >
                        {account.name}
                      </Link>
                      <span className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                        {getPlatformIcon(account.platform)}
                        {account.username}
                      </span>
                    </div>
                  </div>
                  {getAutomationBadge(account.automationMode)}
                </div>

                {/* Badges / Niche */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Badge variant="neutral">{account.niche}</Badge>
                  <Badge variant="info">{account.language}</Badge>
                </div>
              </div>

              {/* Account Card Metadata Details */}
              <div className="py-3 border-y border-zinc-100 grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[11px] text-zinc-400 block uppercase font-semibold">
                    Audience
                  </span>
                  <span className="font-medium text-zinc-800 truncate block">
                    {account.targetAudience}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block uppercase font-semibold">
                    Frequency
                  </span>
                  <span className="font-medium text-zinc-800 block">
                    {account.postingFrequency}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block uppercase font-semibold">
                    Content Tone
                  </span>
                  <span className="font-medium text-zinc-800 block">{account.contentTone}</span>
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block uppercase font-semibold">
                    Status
                  </span>
                  <span
                    className={`font-semibold text-xs flex items-center gap-1 ${
                      account.isEnabled ? 'text-emerald-700' : 'text-zinc-400'
                    }`}
                  >
                    {account.isEnabled ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> Enabled
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3.5 h-3.5" /> Disabled
                      </>
                    )}
                  </span>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="flex items-center justify-between pt-1">
                <button
                  onClick={() => handleToggleEnable(account)}
                  className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  {account.isEnabled ? 'Disable' : 'Enable'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDeleteAccount(account.id, account.name)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Account"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link href={`/accounts/${account.id}`}>
                    <Button variant="outline" size="sm" className="text-xs">
                      <Settings className="w-3.5 h-3.5" /> Manage Profile
                    </Button>
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Add Account Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Social Media Account"
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Account Name"
              placeholder="e.g. Stock Market Institute"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <Select
              label="Platform"
              value={formData.platform}
              onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
              options={[
                { value: 'Instagram', label: 'Instagram' },
                { value: 'YouTube', label: 'YouTube' },
                { value: 'TikTok', label: 'TikTok' },
                { value: 'Facebook', label: 'Facebook' },
                { value: 'LinkedIn', label: 'LinkedIn' },
                { value: 'Twitter', label: 'Twitter / X' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Username / Handle"
              placeholder="e.g. @stockinstitute"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />

            <Input
              label="Niche / Category"
              placeholder="e.g. Finance & Stock Market"
              required
              value={formData.niche}
              onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Audience"
              placeholder="e.g. Retail Investors & Beginners"
              required
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            />

            <Select
              label="Automation Mode"
              value={formData.automationMode}
              onChange={(e) => setFormData({ ...formData, automationMode: e.target.value })}
              options={[
                { value: 'REVIEW', label: 'REVIEW (Manual approval before posting)' },
                { value: 'AUTO', label: 'AUTO (Fully automated generation & publishing)' },
                { value: 'MANUAL', label: 'MANUAL (Draft generation only)' },
              ]}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Language"
              value={formData.language}
              onChange={(e) => setFormData({ ...formData, language: e.target.value })}
            />
            <Input
              label="Country"
              value={formData.country}
              onChange={(e) => setFormData({ ...formData, country: e.target.value })}
            />
            <Input
              label="Posting Frequency"
              value={formData.postingFrequency}
              onChange={(e) => setFormData({ ...formData, postingFrequency: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Content Tone"
              placeholder="e.g. Authoritative & Educational"
              value={formData.contentTone}
              onChange={(e) => setFormData({ ...formData, contentTone: e.target.value })}
            />
            <Input
              label="Preferred Time"
              placeholder="e.g. 09:00 AM EST"
              value={formData.preferredPostingTime}
              onChange={(e) => setFormData({ ...formData, preferredPostingTime: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving Account...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
