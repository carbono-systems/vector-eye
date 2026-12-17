'use client';

import React, { useState } from 'react';
import {
  Globe2,
  MapPin,
  Users2,
  ChevronRight,
  ChevronDown,
  Plus,
  Trash2,
  Layers,
} from 'lucide-react';
import { Tenant, Region, Branch, Team, OrgUser } from '@/types/studio';
import { Modal } from '@/components/ui/Modal';

export interface SelectedOrgNode {
  level: 'tenant' | 'region' | 'branch' | 'team';
  id: string;
}

interface OrgHierarchyTreeProps {
  tenant: Tenant;
  regions: Region[];
  branches: Branch[];
  teams: Team[];
  users: OrgUser[];
  selectedNode: SelectedOrgNode;
  onSelectNode: (node: SelectedOrgNode) => void;
  onCreateRegion: (tenantId: string, name: string, code: string, leadName: string) => void;
  onCreateBranch: (
    tenantId: string,
    regionId: string,
    name: string,
    city: string,
    managerName: string
  ) => void;
  onCreateTeam: (
    tenantId: string,
    regionId: string,
    branchId: string,
    name: string,
    department: string,
    leadName: string
  ) => void;
  onDeleteRegion: (id: string) => void;
  onDeleteBranch: (id: string) => void;
  onDeleteTeam: (id: string) => void;
}

export function OrgHierarchyTree({
  tenant,
  regions,
  branches,
  teams,
  users,
  selectedNode,
  onSelectNode,
  onCreateRegion,
  onCreateBranch,
  onCreateTeam,
  onDeleteRegion,
  onDeleteBranch,
  onDeleteTeam,
}: OrgHierarchyTreeProps) {
  const [expandedRegions, setExpandedRegions] = useState<Record<string, boolean>>({});
  const [expandedBranches, setExpandedBranches] = useState<Record<string, boolean>>({});

  // Modal state for creating Region / Branch / Team
  const [createMode, setCreateMode] = useState<
    | { type: 'region' }
    | { type: 'branch'; regionId: string; regionName: string }
    | { type: 'team'; regionId: string; branchId: string; branchName: string }
    | null
  >(null);

  const [fieldA, setFieldA] = useState('');
  const [fieldB, setFieldB] = useState('');
  const [fieldC, setFieldC] = useState('');

  const tenantRegions = regions.filter((r) => r.tenantId === tenant.id);

  const isRegionExpanded = (id: string) => expandedRegions[id] ?? true;
  const isBranchExpanded = (id: string) => expandedBranches[id] ?? true;

  const openModal = (mode: typeof createMode) => {
    setFieldA('');
    setFieldB('');
    setFieldC('');
    setCreateMode(mode);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!createMode || !fieldA.trim()) return;
    if (createMode.type === 'region') {
      onCreateRegion(tenant.id, fieldA.trim(), fieldB.trim() || 'REG', fieldC.trim() || 'Regional Lead');
    } else if (createMode.type === 'branch') {
      onCreateBranch(
        tenant.id,
        createMode.regionId,
        fieldA.trim(),
        fieldB.trim() || 'Metro Hub',
        fieldC.trim() || 'Branch Manager'
      );
      setExpandedRegions((prev) => ({ ...prev, [createMode.regionId]: true }));
    } else if (createMode.type === 'team') {
      onCreateTeam(
        tenant.id,
        createMode.regionId,
        createMode.branchId,
        fieldA.trim(),
        fieldB.trim() || 'Operations',
        fieldC.trim() || 'Team Lead'
      );
      setExpandedBranches((prev) => ({ ...prev, [createMode.branchId]: true }));
    }
    setCreateMode(null);
  };

  return (
    <div className="glass-panel rounded-2xl p-5 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-800/80">
        <div>
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <Layers className="w-4 h-4 text-cyan-400" />
            Organization Tree
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Click any node to scope the User Directory
          </p>
        </div>
        <button
          onClick={() => openModal({ type: 'region' })}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-cyan-300 transition-colors"
        >
          <Plus className="w-3 h-3" />
          Region
        </button>
      </div>

      {/* Root Tenant Node */}
      <div className="space-y-2 overflow-y-auto pr-1">
        <button
          onClick={() => onSelectNode({ level: 'tenant', id: tenant.id })}
          className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-all ${
            selectedNode.level === 'tenant'
              ? 'bg-indigo-500/15 border-indigo-500/50 text-white'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="min-w-0">
            <div className="text-xs font-semibold truncate">{tenant.name}</div>
            <div className="text-[10px] text-slate-400">All Regions, Branches & Teams</div>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-200">
            {users.filter((u) => u.tenantId === tenant.id).length}
          </span>
        </button>

        {/* Regions */}
        <div className="space-y-1.5 pl-2">
          {tenantRegions.map((reg) => {
            const regBranches = branches.filter((b) => b.regionId === reg.id);
            const regUsersCount = users.filter((u) => u.regionId === reg.id).length;
            const expanded = isRegionExpanded(reg.id);
            const isSelected = selectedNode.level === 'region' && selectedNode.id === reg.id;

            return (
              <div key={reg.id} className="space-y-1">
                <div
                  className={`group flex items-center justify-between gap-1 px-2.5 py-2 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-cyan-500/15 border-cyan-500/50 text-white'
                      : 'bg-slate-900/40 border-transparent hover:bg-slate-900/80 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <button
                      onClick={() =>
                        setExpandedRegions((p) => ({ ...p, [reg.id]: !expanded }))
                      }
                      className="p-0.5 text-slate-500 hover:text-white"
                    >
                      {expanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <button
                      onClick={() => onSelectNode({ level: 'region', id: reg.id })}
                      className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                    >
                      <Globe2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span className="text-xs font-medium truncate">{reg.name}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={() =>
                        openModal({ type: 'branch', regionId: reg.id, regionName: reg.name })
                      }
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-emerald-400 hover:bg-emerald-500/10"
                      title="Add Branch"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onDeleteRegion(reg.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400"
                      title="Delete Region"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                    <span className="text-[10px] font-mono text-slate-400 pl-1">
                      {regUsersCount}
                    </span>
                  </div>
                </div>

                {/* Branches */}
                {expanded && (
                  <div className="pl-5 space-y-1 border-l border-slate-800 ml-3">
                    {regBranches.map((br) => {
                      const brTeams = teams.filter((t) => t.branchId === br.id);
                      const brUsersCount = users.filter((u) => u.branchId === br.id).length;
                      const brExpanded = isBranchExpanded(br.id);
                      const brSelected =
                        selectedNode.level === 'branch' && selectedNode.id === br.id;

                      return (
                        <div key={br.id} className="space-y-1">
                          <div
                            className={`group flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border transition-all ${
                              brSelected
                                ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                                : 'border-transparent hover:bg-slate-900/70 text-slate-300'
                            }`}
                          >
                            <div className="flex items-center gap-1 min-w-0 flex-1">
                              <button
                                onClick={() =>
                                  setExpandedBranches((p) => ({ ...p, [br.id]: !brExpanded }))
                                }
                                className="p-0.5 text-slate-500 hover:text-white"
                              >
                                {brExpanded ? (
                                  <ChevronDown className="w-3 h-3" />
                                ) : (
                                  <ChevronRight className="w-3 h-3" />
                                )}
                              </button>
                              <button
                                onClick={() => onSelectNode({ level: 'branch', id: br.id })}
                                className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                              >
                                <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                <span className="text-xs truncate">{br.name}</span>
                              </button>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() =>
                                  openModal({
                                    type: 'team',
                                    regionId: reg.id,
                                    branchId: br.id,
                                    branchName: br.name,
                                  })
                                }
                                className="opacity-0 group-hover:opacity-100 p-1 rounded text-amber-400 hover:bg-amber-500/10"
                                title="Add Team"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => onDeleteBranch(br.id)}
                                className="opacity-0 group-hover:opacity-100 p-1 rounded text-slate-500 hover:text-rose-400"
                                title="Delete Branch"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                              <span className="text-[10px] font-mono text-slate-500 pl-1">
                                {brUsersCount}
                              </span>
                            </div>
                          </div>

                          {/* Teams */}
                          {brExpanded && (
                            <div className="pl-5 space-y-0.5 border-l border-slate-800/80 ml-2.5">
                              {brTeams.map((tm) => {
                                const tmUsersCount = users.filter((u) => u.teamId === tm.id).length;
                                const tmSelected =
                                  selectedNode.level === 'team' && selectedNode.id === tm.id;
                                return (
                                  <div
                                    key={tm.id}
                                    className={`group flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border transition-all ${
                                      tmSelected
                                        ? 'bg-amber-500/15 border-amber-500/50 text-white'
                                        : 'border-transparent hover:bg-slate-900/60 text-slate-400 hover:text-slate-200'
                                    }`}
                                  >
                                    <button
                                      onClick={() => onSelectNode({ level: 'team', id: tm.id })}
                                      className="flex items-center gap-1.5 min-w-0 flex-1 text-left"
                                    >
                                      <Users2 className="w-3 h-3 text-amber-400 shrink-0" />
                                      <span className="text-[11px] truncate">{tm.name}</span>
                                    </button>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <button
                                        onClick={() => onDeleteTeam(tm.id)}
                                        className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-500 hover:text-rose-400"
                                        title="Delete Team"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                      <span className="text-[10px] font-mono text-slate-500">
                                        {tmUsersCount}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Create Region / Branch / Team Modal */}
      <Modal
        open={Boolean(createMode)}
        onClose={() => setCreateMode(null)}
        title={
          createMode?.type === 'region'
            ? 'Add Region'
            : createMode?.type === 'branch'
            ? `Add Branch to ${createMode.regionName}`
            : createMode?.type === 'team'
            ? `Add Team to ${createMode.branchName}`
            : ''
        }
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {createMode?.type === 'region'
                ? 'Region Name'
                : createMode?.type === 'branch'
                ? 'Branch Name'
                : 'Team Name'}
            </label>
            <input
              type="text"
              required
              placeholder={
                createMode?.type === 'region'
                  ? 'e.g., Asia Pacific'
                  : createMode?.type === 'branch'
                  ? 'e.g., Tokyo Hub'
                  : 'e.g., Cloud Security'
              }
              value={fieldA}
              onChange={(e) => setFieldA(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {createMode?.type === 'region'
                ? 'Region Code'
                : createMode?.type === 'branch'
                ? 'City / Location'
                : 'Department'}
            </label>
            <input
              type="text"
              placeholder={
                createMode?.type === 'region'
                  ? 'e.g., APAC'
                  : createMode?.type === 'branch'
                  ? 'e.g., Tokyo, JP'
                  : 'e.g., InfoSec'
              }
              value={fieldB}
              onChange={(e) => setFieldB(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">
              {createMode?.type === 'branch' ? 'Branch Manager' : 'Lead Name'}
            </label>
            <input
              type="text"
              placeholder="e.g., Kenji Sato"
              value={fieldC}
              onChange={(e) => setFieldC(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateMode(null)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
