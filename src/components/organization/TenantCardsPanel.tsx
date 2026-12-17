'use client';

import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Edit3,
  Trash2,
  Users,
  Globe2,
  CheckCircle2,
} from 'lucide-react';
import { Tenant, PlanTier, OrgUser, Region } from '@/types/studio';
import { Modal } from '@/components/ui/Modal';

interface TenantCardsPanelProps {
  tenants: Tenant[];
  selectedTenantId: string;
  onSelectTenant: (id: string) => void;
  users: OrgUser[];
  regions: Region[];
  onCreateTenant: (input: {
    name: string;
    industry: string;
    domain: string;
    plan: PlanTier;
    seatQuota: number;
    adminEmail: string;
  }) => Tenant;
  onUpdateTenant: (id: string, patch: Partial<Tenant>) => void;
  onDeleteTenant: (id: string) => void;
}

export function TenantCardsPanel({
  tenants,
  selectedTenantId,
  onSelectTenant,
  users,
  regions,
  onCreateTenant,
  onUpdateTenant,
  onDeleteTenant,
}: TenantCardsPanelProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<Tenant | null>(null);

  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Technology & SaaS');
  const [domain, setDomain] = useState('');
  const [plan, setPlan] = useState<PlanTier>('Enterprise');
  const [seatQuota, setSeatQuota] = useState('500');
  const [adminEmail, setAdminEmail] = useState('');
  const [status, setStatus] = useState<'Active' | 'Trial' | 'Suspended'>('Active');

  const openCreateModal = () => {
    setEditingTenant(null);
    setName('');
    setIndustry('Technology & SaaS');
    setDomain('');
    setPlan('Enterprise');
    setSeatQuota('500');
    setAdminEmail('');
    setStatus('Active');
    setModalOpen(true);
  };

  const openEditModal = (t: Tenant, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingTenant(t);
    setName(t.name);
    setIndustry(t.industry);
    setDomain(t.domain);
    setPlan(t.plan);
    setSeatQuota(String(t.seatQuota));
    setAdminEmail(t.adminEmail);
    setStatus(t.status);
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingTenant) {
      onUpdateTenant(editingTenant.id, {
        name: name.trim(),
        industry: industry.trim(),
        domain: domain.trim(),
        plan,
        seatQuota: Number(seatQuota) || 100,
        adminEmail: adminEmail.trim(),
        status,
      });
    } else {
      const created = onCreateTenant({
        name: name.trim(),
        industry: industry.trim(),
        domain: domain.trim() || `${name.toLowerCase().replace(/\s+/g, '')}.com`,
        plan,
        seatQuota: Number(seatQuota) || 250,
        adminEmail: adminEmail.trim() || 'admin@company.com',
      });
      onSelectTenant(created.id);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-indigo-400" />
          <h2 className="text-sm font-semibold text-white">Tenants ({tenants.length})</h2>
        </div>
        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          New Tenant
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {tenants.map((tenant) => {
          const isSelected = tenant.id === selectedTenantId;
          const tUsers = users.filter((u) => u.tenantId === tenant.id);
          const tRegions = regions.filter((r) => r.tenantId === tenant.id);
          const seatPct = Math.min(100, Math.round((tUsers.length / tenant.seatQuota) * 100));

          return (
            <div
              key={tenant.id}
              onClick={() => onSelectTenant(tenant.id)}
              className={`rounded-2xl p-4 cursor-pointer transition-all border ${
                isSelected
                  ? 'bg-indigo-500/10 border-indigo-500/60 shadow-lg shadow-indigo-500/10'
                  : 'glass-card border-slate-800/80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: tenant.accentColor }}
                    />
                    <h3 className="text-sm font-semibold text-white truncate">{tenant.name}</h3>
                    {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 truncate">
                    {tenant.industry} • {tenant.domain}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => openEditModal(tenant, e)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                    title="Edit Tenant"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {tenants.length > 1 && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteTenant(tenant.id);
                        if (isSelected) {
                          const next = tenants.find((x) => x.id !== tenant.id);
                          if (next) onSelectTenant(next.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                      title="Delete Tenant"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-3 text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-cyan-400" />
                    {tUsers.length} / {tenant.seatQuota}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Globe2 className="w-3.5 h-3.5 text-indigo-400" />
                    {tRegions.length} regions
                  </span>
                </div>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                    tenant.status === 'Active'
                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                      : tenant.status === 'Trial'
                      ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                      : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {tenant.plan} • {tenant.status}
                </span>
              </div>

              <div className="mt-2.5 w-full h-1.5 rounded-full bg-slate-900 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                  style={{ width: `${Math.max(4, seatPct)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Tenant Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTenant ? `Edit Tenant: ${editingTenant.name}` : 'Create New Tenant'}
        subtitle="Provision an isolated enterprise tenant workspace with custom seat quota."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              Organization Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g., Horizon Aerospace Corp"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Industry</label>
              <input
                type="text"
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Primary Domain
              </label>
              <input
                type="text"
                placeholder="horizonaero.com"
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Plan Tier</label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as PlanTier)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Enterprise">Enterprise</option>
                <option value="Growth">Growth</option>
                <option value="Starter">Starter</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Seat Quota</label>
              <input
                type="number"
                min={10}
                value={seatQuota}
                onChange={(e) => setSeatQuota(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Primary Admin Email
              </label>
              <input
                type="email"
                placeholder="admin@horizonaero.com"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            {editingTenant && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as 'Active' | 'Trial' | 'Suspended')}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Trial">Trial</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              {editingTenant ? 'Save Changes' : 'Create Tenant'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
