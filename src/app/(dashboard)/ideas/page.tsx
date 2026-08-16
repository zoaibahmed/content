'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Lightbulb,
  Trash2,
  Edit3,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
  RefreshCw,
  Zap,
  TrendingUp,
  FileText,
  Flame,
} from 'lucide-react';
import {
  Card,
  Button,
  Input,
  Select,
  Textarea,
  Badge,
  Modal,
  EmptyState,
  SkeletonLoader,
} from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function IdeasPage() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAccount, setFilterAccount] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Manual Create/Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingIdea, setEditingIdea] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // AI Generator Modal
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [aiStep, setAIStep] = useState<
    'IDLE' | 'RESEARCHING' | 'GENERATING' | 'EVALUATING' | 'IMPROVING' | 'DONE'
  >('IDLE');
  const [aiForm, setAIForm] = useState({
    accountId: '',
    count: 5,
    optionalTopic: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [ideasRes, accRes] = await Promise.all([
        fetch('/api/ideas'),
        fetch('/api/accounts'),
      ]);
      const ideasData = await ideasRes.json();
      const accData = await accRes.json();

      setIdeas(ideasData.ideas || []);
      setAccounts(accData.accounts || []);

      if (accData.accounts?.length > 0 && !formData.accountId) {
        setFormData((prev) => ({ ...prev, accountId: accData.accounts[0].id }));
        setAIForm((prev) => ({ ...prev, accountId: accData.accounts[0].id }));
      }
    } catch (error) {
      toast.error('Failed to load ideas data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Run AI Idea Generation Workflow
  const handleRunAIGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiForm.accountId) {
      toast.error('Please select an account');
      return;
    }

    setAIStep('RESEARCHING');

    try {
      await new Promise((r) => setTimeout(r, 600));
      setAIStep('GENERATING');

      const res = await fetch('/api/ai/ideas/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(aiForm),
      });

      setAIStep('EVALUATING');
      await new Promise((r) => setTimeout(r, 600));

      setAIStep('IMPROVING');
      await new Promise((r) => setTimeout(r, 600));

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AI Generation failed');

      setAIStep('DONE');
      toast.success(`Generated and evaluated ${data.count} new AI ideas!`);
      setIsAIModalOpen(false);
      setAIStep('IDLE');
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
      setAIStep('IDLE');
    }
  };

  const handleOpenCreateModal = () => {
    setEditingIdea(null);
    setFormData({
      title: '',
      description: '',
      accountId: accounts[0]?.id || '',
      category: 'General',
      status: 'NEW',
      score: 75,
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (idea: any) => {
    setEditingIdea(idea);
    setFormData({
      title: idea.title,
      description: idea.description,
      accountId: idea.accountId,
      category: idea.category,
      status: idea.status,
      score: idea.score,
    });
    setIsModalOpen(true);
  };

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    accountId: '',
    category: 'General',
    status: 'NEW',
    score: 75,
  });

  const handleSubmitManual = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const url = editingIdea ? `/api/ideas/${editingIdea.id}` : '/api/ideas';
      const method = editingIdea ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Operation failed');

      toast.success(editingIdea ? 'Idea updated!' : 'Idea created!');
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete idea "${title}"?`)) return;

    try {
      const res = await fetch(`/api/ideas/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete idea');
      toast.success('Idea deleted');
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleQuickStatusChange = async (idea: any, newStatus: string) => {
    try {
      const res = await fetch(`/api/ideas/${idea.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      toast.success(`Idea status changed to ${newStatus}`);
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredIdeas = ideas.filter((idea) => {
    const matchesSearch =
      idea.title.toLowerCase().includes(search.toLowerCase()) ||
      idea.description.toLowerCase().includes(search.toLowerCase()) ||
      idea.category.toLowerCase().includes(search.toLowerCase());
    const matchesAccount = filterAccount === 'ALL' || idea.accountId === filterAccount;
    const matchesStatus = filterStatus === 'ALL' || idea.status === filterStatus;
    return matchesSearch && matchesAccount && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <Badge variant="success">APPROVED</Badge>;
      case 'SCORED':
        return <Badge variant="purple">SCORED</Badge>;
      case 'RESEARCHING':
        return <Badge variant="info">RESEARCHING</Badge>;
      case 'REJECTED':
        return <Badge variant="danger">REJECTED</Badge>;
      default:
        return <Badge variant="default">NEW</Badge>;
    }
  };

  const getScoreBadge = (score: number) => {
    if (score >= 85) return 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/40';
    if (score >= 70) return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/40';
    return 'text-zinc-600 dark:text-zinc-400 bg-zinc-100 dark:bg-white/[0.06] border-zinc-200 dark:border-white/[0.08]';
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-black text-zinc-900 dark:text-white tracking-tight">Viral Idea Hub</h2>
            <Badge variant="purple">AI Evaluated</Badge>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            Discover, evaluate, and transform trending concepts into complete spoken scripts.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => setIsAIModalOpen(true)} variant="gradient" size="sm" className="gap-2 shadow-sm font-bold">
            <Sparkles className="w-4 h-4 text-white" /> Generate AI Ideas
          </Button>
          <Button onClick={handleOpenCreateModal} variant="outline" size="sm" className="gap-1.5">
            <Plus className="w-4 h-4" /> Manual Idea
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white dark:bg-[#13151f] p-4 rounded-2xl border border-zinc-200/80 dark:border-white/[0.08] shadow-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400 dark:text-zinc-500" />
          <input
            type="text"
            placeholder="Search ideas, description, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Account:</label>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="px-3 py-2 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Accounts</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400">Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-xl text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Statuses</option>
              <option value="NEW">NEW</option>
              <option value="RESEARCHING">RESEARCHING</option>
              <option value="SCORED">SCORED</option>
              <option value="APPROVED">APPROVED</option>
              <option value="REJECTED">REJECTED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ideas List Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonLoader key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : filteredIdeas.length === 0 ? (
        <EmptyState
          title="No viral ideas found"
          description="Use the AI Trend Generator or manually create an idea to start filling your video queue."
          action={
            <Button onClick={() => setIsAIModalOpen(true)} variant="primary" size="sm">
              <Sparkles className="w-4 h-4 mr-2 text-white" /> Generate AI Ideas
            </Button>
          }
          icon={Lightbulb}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredIdeas.map((idea) => (
            <Card
              key={idea.id}
              className="flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/[0.15] transition-all space-y-4 relative group"
            >
              {/* Header */}
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider block">
                    {idea.account?.name || 'Unassigned'}
                  </span>
                  {getStatusBadge(idea.status)}
                </div>

                <h3 className="font-extrabold text-sm text-zinc-900 dark:text-white leading-snug">{idea.title}</h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">{idea.description}</p>
              </div>

              {/* Score & Category */}
              <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400 dark:text-zinc-500 font-medium">Virality Score:</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-black rounded-lg border ${getScoreBadge(
                      idea.score
                    )}`}
                  >
                    {idea.score}/100
                  </span>
                </div>
                <Badge variant="neutral">{idea.category}</Badge>
              </div>

              {/* Actions Footer */}
              <div className="pt-3 border-t border-zinc-100 dark:border-white/[0.08] flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {idea.status === 'APPROVED' ? (
                    <Link href={`/content`}>
                      <Button variant="primary" size="sm" className="text-[11px] py-1 gap-1">
                        <FileText className="w-3 h-3" /> Go to Studio
                      </Button>
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleQuickStatusChange(idea, 'APPROVED')}
                      className="px-3 py-1.5 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-xl border border-emerald-200 dark:border-emerald-800/40 transition-colors"
                      title="Approve Idea & Move to Script Studio"
                    >
                      Approve & Script
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(idea)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/[0.08] transition-colors"
                    title="Edit Idea"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(idea.id, idea.title)}
                    className="p-1.5 rounded-xl text-zinc-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete Idea"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* AI GENERATE IDEAS MODAL */}
      <Modal
        isOpen={isAIModalOpen}
        onClose={() => {
          if (aiStep === 'IDLE' || aiStep === 'DONE') setIsAIModalOpen(false);
        }}
        title="Generate AI Content Ideas"
      >
        <form onSubmit={handleRunAIGeneration} className="space-y-4">
          <Select
            label="Select Brand Account"
            value={aiForm.accountId}
            onChange={(e) => setAIForm({ ...aiForm, accountId: e.target.value })}
            options={accounts.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.platform} - ${a.niche})`,
            }))}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Number of Ideas"
              value={String(aiForm.count)}
              onChange={(e) => setAIForm({ ...aiForm, count: Number(e.target.value) })}
              options={[
                { value: '3', label: '3 Ideas' },
                { value: '5', label: '5 Ideas (Recommended)' },
                { value: '10', label: '10 Ideas' },
              ]}
            />

            <Input
              label="Optional Topic / Category Focus"
              placeholder="e.g. Dividend stocks, AI tools, Q4 trends"
              value={aiForm.optionalTopic}
              onChange={(e) => setAIForm({ ...aiForm, optionalTopic: e.target.value })}
            />
          </div>

          {/* AI Progress Tracker */}
          {aiStep !== 'IDLE' && (
            <div className="p-4 bg-zinc-50 dark:bg-[#161926] border border-zinc-200 dark:border-white/[0.08] rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-zinc-900 dark:text-white">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />
                  AI Intelligence Engine Active...
                </span>
                <span className="text-zinc-400 dark:text-zinc-500 uppercase">{aiStep}</span>
              </div>
              <div className="w-full bg-zinc-200 dark:bg-white/[0.08] h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-600 h-full transition-all duration-500"
                  style={{
                    width:
                      aiStep === 'RESEARCHING'
                        ? '25%'
                        : aiStep === 'GENERATING'
                        ? '50%'
                        : aiStep === 'EVALUATING'
                        ? '75%'
                        : aiStep === 'IMPROVING'
                        ? '90%'
                        : '100%',
                  }}
                />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                {aiStep === 'RESEARCHING' && 'Discovering latest trends and audience interest gaps...'}
                {aiStep === 'GENERATING' && 'Generating brand-tailored content angles & hooks...'}
                {aiStep === 'EVALUATING' && 'Evaluating virality scores on audience fit & timeliness...'}
                {aiStep === 'IMPROVING' && 'Running AI improvement loop on low-scoring angles...'}
                {aiStep === 'DONE' && 'Complete! Saving ideas to your pipeline.'}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-white/[0.08]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsAIModalOpen(false)}
              disabled={aiStep !== 'IDLE'}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="gradient"
              disabled={aiStep !== 'IDLE'}
              className="gap-2 font-bold"
            >
              <Sparkles className="w-4 h-4 text-white" />
              {aiStep !== 'IDLE' ? 'Running AI Engine...' : 'Run AI Idea Generator'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MANUAL CREATE / EDIT MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingIdea ? 'Edit Content Idea' : 'Create Manual Content Idea'}
      >
        <form onSubmit={handleSubmitManual} className="space-y-4">
          <Input
            label="Idea Title"
            placeholder="e.g. 5 Dividend Stocks To Buy Right Now"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <Textarea
            label="Description & Premise"
            placeholder="Brief explanation of hook, core breakdown, and call to action..."
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Assign to Account"
              value={formData.accountId}
              onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
              options={accounts.map((a) => ({
                value: a.id,
                label: `${a.name} (${a.platform})`,
              }))}
            />

            <Input
              label="Category"
              placeholder="e.g. Stock Analysis, AI Tools"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              options={[
                { value: 'NEW', label: 'NEW' },
                { value: 'RESEARCHING', label: 'RESEARCHING' },
                { value: 'SCORED', label: 'SCORED' },
                { value: 'APPROVED', label: 'APPROVED (Sends to Pipeline)' },
                { value: 'REJECTED', label: 'REJECTED' },
              ]}
            />

            <Input
              label="Virality Score (0 - 100)"
              type="number"
              min="0"
              max="100"
              value={String(formData.score)}
              onChange={(e) => setFormData({ ...formData, score: Number(e.target.value) })}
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
              {isSubmitting
                ? 'Saving Idea...'
                : editingIdea
                ? 'Update Idea'
                : 'Create Idea'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
