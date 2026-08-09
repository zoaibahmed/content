'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  FileText,
  Video,
  Clock,
  CheckCircle2,
  Calendar,
  Eye,
  TrendingUp,
  Sparkles,
  Edit3,
  Trash2,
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

export default function ContentPipelinePage() {
  const [projects, setProjects] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [filterAccount, setFilterAccount] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Create Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    accountId: '',
    ideaId: '',
    contentType: 'Talking Head',
    status: 'SCRIPT',
    scheduledDate: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [projRes, accRes, ideaRes] = await Promise.all([
        fetch('/api/content'),
        fetch('/api/accounts'),
        fetch('/api/ideas'),
      ]);
      const projData = await projRes.json();
      const accData = await accRes.json();
      const ideaData = await ideaRes.json();

      setProjects(projData.contentProjects || []);
      setAccounts(accData.accounts || []);
      setIdeas(ideaData.ideas || []);

      if (accData.accounts?.length > 0 && !formData.accountId) {
        setFormData((prev) => ({ ...prev, accountId: accData.accounts[0].id }));
      }
    } catch (error) {
      toast.error('Failed to load content projects');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create project');

      toast.success('Content Project initialized!');
      setIsModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (!confirm(`Delete project "${title}"?`)) return;
    try {
      const res = await fetch(`/api/content/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete project');
      toast.success('Project deleted');
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchesAccount = filterAccount === 'ALL' || p.accountId === filterAccount;
    const matchesStatus = filterStatus === 'ALL' || p.status === filterStatus;
    return matchesSearch && matchesAccount && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <Badge variant="success">APPROVED</Badge>;
      case 'PRODUCTION':
        return <Badge variant="purple">PRODUCTION</Badge>;
      case 'SCRIPT':
        return <Badge variant="info">SCRIPT</Badge>;
      case 'REVIEW':
        return <Badge variant="warning">HUMAN REVIEW</Badge>;
      case 'PUBLISHED':
        return <Badge variant="success">PUBLISHED</Badge>;
      default:
        return <Badge variant="neutral">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">Content Pipeline Studio</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Manage end-to-end social media content from approved script to AI video rendering.
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm">
          <Plus className="w-4 h-4" /> New Content Project
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-3 text-zinc-400" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-zinc-500">Account:</label>
            <select
              value={filterAccount}
              onChange={(e) => setFilterAccount(e.target.value)}
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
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
              className="px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg text-xs text-zinc-800 focus:outline-none focus:ring-2 focus:ring-zinc-900"
            >
              <option value="ALL">All Statuses</option>
              <option value="IDEA">IDEA</option>
              <option value="SCRIPT">SCRIPT</option>
              <option value="PRODUCTION">PRODUCTION</option>
              <option value="REVIEW">REVIEW</option>
              <option value="APPROVED">APPROVED</option>
              <option value="PUBLISHED">PUBLISHED</option>
            </select>
          </div>
        </div>
      </div>

      {/* Projects List */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <SkeletonLoader key={i} className="h-56 w-full" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <EmptyState
          title="No content projects found"
          description="Create a content project to start generating scripts and AI videos."
          action={
            <Button onClick={() => setIsModalOpen(true)} variant="primary" size="sm">
              <Plus className="w-4 h-4 mr-2" /> New Content Project
            </Button>
          }
          icon={FileText}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider block">
                    {p.account?.name || 'Unassigned'}
                  </span>
                  {getStatusBadge(p.status)}
                </div>

                <h3 className="font-bold text-sm text-zinc-900 leading-snug">{p.title}</h3>
                <p className="text-xs text-zinc-500">Format: {p.contentType}</p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Link href={`/content/${p.id}/script`}>
                    <Button variant="outline" size="sm" className="text-xs gap-1">
                      <FileText className="w-3.5 h-3.5" /> Script Studio
                    </Button>
                  </Link>

                  <Link href={`/content/${p.id}/video`}>
                    <Button variant="primary" size="sm" className="text-xs gap-1">
                      <Video className="w-3.5 h-3.5" /> Video Studio
                    </Button>
                  </Link>
                </div>

                <button
                  onClick={() => handleDeleteProject(p.id, p.title)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* CREATE MODAL */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Content Project"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g. 5 High Yield Dividend Stocks for Q4"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />

          <Select
            label="Select Brand Account"
            value={formData.accountId}
            onChange={(e) => setFormData({ ...formData, accountId: e.target.value })}
            options={accounts.map((a) => ({
              value: a.id,
              label: `${a.name} (${a.platform})`,
            }))}
          />

          <Select
            label="Content Type / Presenter Format"
            value={formData.contentType}
            onChange={(e) => setFormData({ ...formData, contentType: e.target.value })}
            options={[
              { value: 'Talking Head', label: 'Talking Head' },
              { value: 'AI Avatar', label: 'AI Avatar' },
              { value: 'Faceless B-Roll', label: 'Faceless B-Roll' },
              { value: 'Motion Graphics', label: 'Motion Graphics' },
            ]}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200">
            <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
