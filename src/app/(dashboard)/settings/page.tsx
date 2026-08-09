'use client';

import React, { useEffect, useState } from 'react';
import {
  Sliders,
  Shield,
  Key,
  CheckCircle2,
  RefreshCw,
  Database,
  Lock,
  Layers,
} from 'lucide-react';
import { Card, Button, Badge, Input, Select, SkeletonLoader } from '@/components/common/UIComponents';
import { toast } from 'sonner';

export default function SettingsPage() {
  const [credentials, setCredentials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);

  const fetchCredentials = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings/validate-keys');
      const data = await res.json();
      setCredentials(data.credentialStatuses || []);
    } catch (error) {
      toast.error('Failed to validate credentials');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCredentials();
  }, []);

  const handleTestKeys = async () => {
    setValidating(true);
    try {
      await fetchCredentials();
      toast.success('API Provider Credential health check updated!');
    } catch (error) {
      toast.error('Failed to validate keys');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-200">
        <div>
          <h2 className="text-xl font-bold text-zinc-900 tracking-tight">System & Integration Settings</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Configure global defaults, provider API credentials, and review mode settings.
          </p>
        </div>

        <Button onClick={handleTestKeys} variant="outline" size="sm" disabled={validating} className="gap-2 text-xs">
          <RefreshCw className={`w-3.5 h-3.5 ${validating ? 'animate-spin' : ''}`} /> Test API Credentials
        </Button>
      </div>

      {loading ? (
        <SkeletonLoader className="h-96 w-full" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: API Provider Connections Panel */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="space-y-5 p-6 bg-white border border-zinc-200 shadow-sm">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-2">
                  <Key className="w-4 h-4 text-zinc-800" />
                  Provider Integration Credentials & Status
                </h3>
                <Badge variant="purple">Phase 5 Validator</Badge>
              </div>

              <div className="space-y-4 text-xs">
                {credentials.map((cred: any, idx: number) => (
                  <div key={idx} className="p-4 bg-zinc-50 border border-zinc-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-zinc-900">{cred.provider}</span>
                      <Badge variant={cred.status === 'CONNECTED' ? 'success' : 'warning'}>
                        {cred.status}
                      </Badge>
                    </div>
                    <p className="text-zinc-600 text-[11px]">{cred.details}</p>
                    <div className="pt-2 border-t border-zinc-200 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                      <span>Env Variable: {cred.envKeyName}</span>
                      <span className="font-bold text-zinc-800">{cred.executionMode}</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Column: Platform Configuration Defaults */}
          <div className="space-y-6">
            <Card className="space-y-4 p-6">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-900 border-b border-zinc-100 pb-3">
                Global Platform Defaults
              </h3>

              <div className="space-y-4 text-xs">
                <Select
                  label="Default Human Review Mode"
                  value="REVIEW"
                  options={[
                    { value: 'AUTO', label: 'Autonomous Auto-Publish' },
                    { value: 'REVIEW', label: 'Human Review Gate Required' },
                    { value: 'MANUAL', label: 'Draft Only Mode' },
                  ]}
                />

                <Select
                  label="Default AI Model Tier"
                  value="CHEAP"
                  options={[
                    { value: 'CHEAP', label: 'Balanced (gpt-4o-mini / Fast)' },
                    { value: 'STRONG', label: 'High Reasoning (gpt-4o / Deep)' },
                  ]}
                />

                <div className="p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-zinc-600 text-[11px]">
                  <span className="font-semibold text-zinc-800">Security Note:</span> API keys are loaded strictly from server-side environment variables and are never exposed to client bundles.
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
