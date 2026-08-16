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
  UserCheck,
  Sparkles,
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
        return <Instagram className="w-3.5 h-3.5 text-pink-500" />;
      case 'YouTube':
        return <Youtube className="w-3.5 h-3.5 text-red-500" />;
      case 'TikTok':
        return <TikTokIcon className="w-3.5 h-3.5 text-indigo-400" />;
      default:
        return <Globe className="w-3.5 h-3.5 text-zinc-400" />;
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
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Creator Profiles & Avatars</h2>
            <Badge variant="purple">Multi-Brand Vault</Badge>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Manage your authentic avatar likeness, tone of voice, and multi-channel publishing rules.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm" className="gap-2">
          <Plus className="w-4 h-4" /> Add Profile
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#13151f] p-4 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Search accounts, niche, or username..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 shrink-0">Platform:</label>
          <select
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value)}
            className="px-3 py-2 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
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
          title="No creator profiles found"
          description="Add your first brand profile or creator avatar to start generating automated videos."
          action={
            <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm">
              <Plus className="w-4 h-4 mr-2" /> Add First Profile
            </Button>
          }
          icon={Users}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAccounts.map((account) => (
            <Card
              key={account.id}
              className="flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all space-y-5 relative group"
            >
              {/* Account Card Header */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/[0.1] bg-zinc-100 dark:bg-zinc-800 shrink-0 shadow-sm">
                      {account.identityProfile?.avatarUrl ? (
                        <img src={account.identityProfile.avatarUrl} alt={account.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center font-black text-sm text-zinc-700 dark:text-zinc-200">
                          {account.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/accounts/${account.id}`}
                        className="font-extrabold text-sm text-zinc-900 dark:text-white hover:underline block leading-snug"
                      >
                        {account.name}
                      </Link>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5 mt-0.5 font-medium">
                        {getPlatformIcon(account.platform)}
                        {account.username}
                      </span>
                    </div>
                  </div>
                  {getAutomationBadge(account.automationMode)}
                </div>

                {/* Badges / Niche */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <Badge variant="neutral">{account.niche}</Badge>
                  <Badge variant="info">{account.language}</Badge>
                </div>
              </div>

              {/* Account Card Metadata Details */}
              <div className="py-3 border-y border-zinc-100 dark:border-white/[0.08] grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block uppercase font-bold">
                    Audience
                  </span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate block">
                    {account.targetAudience}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block uppercase font-bold">
                    Frequency
                  </span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">
                    {account.postingFrequency}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block uppercase font-bold">
                    Tone
                  </span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200 block">{account.contentTone}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-500 block uppercase font-bold">
                    Status
                  </span>
                  <span
                    className={`font-bold text-xs flex items-center gap-1 ${
                      account.isEnabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-zinc-400'
                    }`}
                  >
                    {account.isEnabled ? (
                      <>
                        <CheckCircle className="w-3.5 h-3.5" /> Active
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
                  className="text-xs font-bold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
                >
                  {account.isEnabled ? 'Disable' : 'Enable'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDeleteAccount(account.id, account.name)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete Account"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <Link href={`/accounts/${account.id}`}>
                    <Button variant="outline" size="sm" className="text-xs gap-1.5">
                      <Settings className="w-3.5 h-3.5" /> Manage Avatar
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
        title="Add New Creator Profile"
      >
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Profile / Channel Name"
              placeholder="e.g. Daily Tech Radar"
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
              placeholder="e.g. @dailytechradar"
              required
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
            />

            <Input
              label="Niche / Category"
              placeholder="e.g. AI & Emerging Tech"
              required
              value={formData.niche}
              onChange={(e) => setFormData({ ...formData, niche: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Target Audience"
              placeholder="e.g. Tech Founders & Developers"
              required
              value={formData.targetAudience}
              onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
            />

            <Select
              label="Publishing Mode"
              value={formData.automationMode}
              onChange={(e) => setFormData({ ...formData, automationMode: e.target.value })}
              options={[
                { value: 'REVIEW', label: 'REVIEW (Manual approval before posting)' },
                { value: 'AUTO', label: 'AUTO (Autonomous rendering & posting)' },
                { value: 'MANUAL', label: 'MANUAL (Draft mode only)' },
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
              placeholder="e.g. High-energy & Insightful"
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

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-white/[0.08]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving Profile...' : 'Create Profile'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
