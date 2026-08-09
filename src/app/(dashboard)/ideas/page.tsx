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
  ChevronDown,
  ChevronUp,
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

  // Selected Idea for Evaluation Details Drawer
  const [selectedEvalIdea, setSelectedEvalIdea] = useState<any | null>(null);

  // Manual Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    accountId: '',
    category: 'General',
    status: 'NEW',
    score: 0,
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

  // Run AI Idea Generation Workflow (Research -> Idea Gen -> Evaluation -> Improvement Loop)
  const handleRunAIGeneration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiForm.accountId) {
      toast.error('Please select an account');
      return;
    }

    setAIStep('RESEARCHING');

    try {
      // Step 1: Researching
      await new Promise((r) => setTimeout(r, 600));
      setAIStep('GENERATING');

      // Step 2: Generating & Evaluating on Backend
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

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    if (score >= 70) return 'text-amber-700 bg-amber-50 border-amber-200';
    return 'text-zinc-700 bg-zinc-100 border-zinc-200';
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Content Ideas Bank</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Capture, AI-research, score, and approve ideas before sending to Script & Hook Studio.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => setIsAIModalOpen(true)} variant="primary" size="sm" className="gap-2">
            <Sparkles className="w-4 h-4 text-white" /> Generate AI Ideas
          </Button>
          <Button onClick={handleOpenCreateModal} variant="outline" size="sm">
            <Plus className="w-4 h-4" /> Manual Idea
          </Button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Search ideas, description, category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-zinc-500">Account:</label>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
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
            <label className="text-xs font-semibold text-zinc-500">Status:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs font-medium text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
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
          title="No ideas found"
          description="Use the AI Idea Generator or manually add an idea to get started."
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
              className="flex flex-col justify-between hover:border-zinc-300 transition-all space-y-4"
            >
              {/* Header */}
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                    {idea.account?.name || 'Unassigned'}
                  </span>
                  {getStatusBadge(idea.status)}
                </div>

                <h3 className="font-bold text-sm text-zinc-900 leading-snug">{idea.title}</h3>
                <p className="text-xs text-zinc-600 line-clamp-2">{idea.description}</p>
              </div>

              {/* Score & Category */}
              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-500">Virality Score:</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-bold rounded-md border ${getScoreColor(
                      idea.score
                    )}`}
                  >
                    {idea.score}/100
                  </span>
                </div>
                <Badge variant="neutral">{idea.category}</Badge>
              </div>

              {/* Actions Footer */}
              <div className="pt-2 border-t border-zinc-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {idea.status === 'APPROVED' ? (
                    <Link href={`/content`}>
                      <span className="px-2.5 py-1 text-[11px] font-semibold text-zinc-900 bg-zinc-100 hover:bg-zinc-200 rounded border border-zinc-300 transition-colors flex items-center gap-1">
                        <FileText className="w-3 h-3 text-zinc-700" /> Script Studio
                      </span>
                    </Link>
                  ) : (
                    <button
                      onClick={() => handleQuickStatusChange(idea, 'APPROVED')}
                      className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded border border-emerald-200 transition-colors"
                      title="Approve Idea & Move to Script Studio"
                    >
                      Approve & Script
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenEditModal(idea)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 transition-colors"
                    title="Edit Idea"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(idea.id, idea.title)}
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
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
            <div className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-zinc-900">
                <span className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-zinc-900" />
                  AI Intelligence Engine Active...
                </span>
                <span className="text-zinc-500 uppercase">{aiStep}</span>
              </div>
              <div className="w-full bg-zinc-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-zinc-900 h-full transition-all duration-500"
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
              <p className="text-[11px] text-zinc-500">
                {aiStep === 'RESEARCHING' && 'Discovering latest trends and audience interest gaps...'}
                {aiStep === 'GENERATING' && 'Generating brand-tailored content angles & hooks...'}
                {aiStep === 'EVALUATING' && 'Evaluating virality scores on audience fit & timeliness...'}
                {aiStep === 'IMPROVING' && 'Running AI improvement loop on low-scoring angles...'}
                {aiStep === 'DONE' && 'Complete! Saving ideas to your pipeline.'}
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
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
              variant="primary"
              disabled={aiStep !== 'IDLE'}
              className="gap-2"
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

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5">
                Virality Score (0 - 100)
              </label>
              <input
                type="number"
                min="0"
                max="100"
                value={formData.score}
                onChange={(e) => setFormData({ ...formData, score: Number(e.target.value) })}
                className="w-full px-3.5 py-2 bg-white border border-zinc-300 rounded-lg text-sm text-zinc-900 focus:ring-2 focus:ring-zinc-900"
              />
            </div>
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
