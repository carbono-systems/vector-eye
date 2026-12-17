'use client';

import React from 'react';
import {
  Building2,
  Globe2,
  MapPin,
  Users2,
  User,
  ChevronRight,
  RotateCcw,
  Sparkles,
  Calendar,
  BookOpen,
  SlidersHorizontal,
} from 'lucide-react';
import {
  Tenant,
  Region,
  Branch,
  Team,
  OrgUser,
  VideoCourse,
  ReportFilterState,
  ReportType,
  DateRangePreset,
} from '@/types/studio';

interface HierarchyFilterBarProps {
  filters: ReportFilterState;
  onChange: (next: ReportFilterState) => void;
  onGenerate: () => void;
  onReset: () => void;
  isGenerating: boolean;
  tenants: Tenant[];
  regions: Region[];
  branches: Branch[];
  teams: Team[];
  users: OrgUser[];
  courses: VideoCourse[];
}

export function HierarchyFilterBar({
  filters,
  onChange,
  onGenerate,
  onReset,
  isGenerating,
  tenants,
  regions,
  branches,
  teams,
  users,
  courses,
}: HierarchyFilterBarProps) {
  const tenantRegions = regions.filter((r) => r.tenantId === filters.tenantId);

  const regionBranches = branches.filter(
    (b) =>
      b.tenantId === filters.tenantId &&
      (filters.regionId === 'ALL' || b.regionId === filters.regionId)
  );

  const branchTeams = teams.filter(
    (t) =>
      t.tenantId === filters.tenantId &&
      (filters.regionId === 'ALL' || t.regionId === filters.regionId) &&
      (filters.branchId === 'ALL' || t.branchId === filters.branchId)
  );

  const scopedUsers = users.filter(
    (u) =>
      u.tenantId === filters.tenantId &&
      (filters.regionId === 'ALL' || u.regionId === filters.regionId) &&
      (filters.branchId === 'ALL' || u.branchId === filters.branchId) &&
      (filters.teamId === 'ALL' || u.teamId === filters.teamId)
  );

  const handleTenantChange = (tenantId: string) => {
    onChange({
      ...filters,
      tenantId,
      regionId: 'ALL',
      branchId: 'ALL',
      teamId: 'ALL',
      userId: 'ALL',
    });
  };

  const handleRegionChange = (regionId: string) => {
    onChange({
      ...filters,
      regionId,
      branchId: 'ALL',
      teamId: 'ALL',
      userId: 'ALL',
    });
  };

  const handleBranchChange = (branchId: string) => {
    onChange({
      ...filters,
      branchId,
      teamId: 'ALL',
      userId: 'ALL',
    });
  };

  const handleTeamChange = (teamId: string) => {
    onChange({
      ...filters,
      teamId,
      userId: 'ALL',
    });
  };

  return (
    <div className="glass-panel rounded-2xl p-5 space-y-5 border border-slate-800/90">
      {/* Row 1: 5-Level Cascading Hierarchy */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Report Scope Hierarchy (Tenant → Region → Branch → Team → User)
          </span>
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset to Tenant Level
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-3">
          {/* 1. Tenant */}
          <div className="relative bg-slate-900/80 border border-indigo-500/30 rounded-xl p-3">
            <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-300 mb-1.5">
              <Building2 className="w-3.5 h-3.5" />
              1. Tenant
            </label>
            <select
              value={filters.tenantId}
              onChange={(e) => handleTenantChange(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <ChevronRight className="hidden xl:block w-4 h-4 text-slate-600 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
          </div>

          {/* 2. Region */}
          <div className="relative bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Globe2 className="w-3.5 h-3.5 text-cyan-400" />
              2. Region
            </label>
            <select
              value={filters.regionId}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Regions ({tenantRegions.length})</option>
              {tenantRegions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.code})
                </option>
              ))}
            </select>
            <ChevronRight className="hidden xl:block w-4 h-4 text-slate-600 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
          </div>

          {/* 3. Branch */}
          <div className="relative bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              3. Branch
            </label>
            <select
              value={filters.branchId}
              onChange={(e) => handleBranchChange(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Branches ({regionBranches.length})</option>
              {regionBranches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
            <ChevronRight className="hidden xl:block w-4 h-4 text-slate-600 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
          </div>

          {/* 4. Team */}
          <div className="relative bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <Users2 className="w-3.5 h-3.5 text-amber-400" />
              4. Team
            </label>
            <select
              value={filters.teamId}
              onChange={(e) => handleTeamChange(e.target.value)}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Teams ({branchTeams.length})</option>
              {branchTeams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            <ChevronRight className="hidden xl:block w-4 h-4 text-slate-600 absolute -right-3.5 top-1/2 -translate-y-1/2 z-10" />
          </div>

          {/* 5. User */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3">
            <label className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              <User className="w-3.5 h-3.5 text-rose-400" />
              5. User
            </label>
            <select
              value={filters.userId}
              onChange={(e) => onChange({ ...filters, userId: e.target.value })}
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-lg px-2.5 py-2 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            >
              <option value="ALL">All Users ({scopedUsers.length})</option>
              {scopedUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} — {u.role}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Row 2: Report Parameters & Generate Button */}
      <div className="pt-4 border-t border-slate-800/80 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5 text-indigo-400" />
              Report Focus
            </label>
            <select
              value={filters.reportType}
              onChange={(e) =>
                onChange({ ...filters, reportType: e.target.value as ReportType })
              }
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="Completion & Compliance">Completion & Compliance</option>
              <option value="Engagement & Watch Time">Engagement & Watch Time</option>
              <option value="Quiz Performance">Quiz Performance</option>
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              Course Scope
            </label>
            <select
              value={filters.courseId}
              onChange={(e) => onChange({ ...filters, courseId: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="ALL">All Assigned Video Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              Time Window
            </label>
            <select
              value={filters.dateRange}
              onChange={(e) =>
                onChange({ ...filters, dateRange: e.target.value as DateRangePreset })
              }
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="Last 7 Days">Last 7 Days</option>
              <option value="Last 30 Days">Last 30 Days</option>
              <option value="Q4 2026">Q4 2026</option>
              <option value="Year to Date">Year to Date</option>
            </select>
          </div>
        </div>

        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 disabled:opacity-60 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all shrink-0"
        >
          <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
          {isGenerating ? 'Generating Report...' : 'Generate Report'}
        </button>
      </div>
    </div>
  );
}
