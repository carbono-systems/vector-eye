'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  FileText,
  CalendarClock,
  ChevronRight,
  Users,
  CheckCircle2,
  Award,
  Clock,
  ShieldCheck,
  ArrowUpRight,
  BookOpen,
} from 'lucide-react';
import {
  Tenant,
  Region,
  Branch,
  Team,
  OrgUser,
  ReportFilterState,
} from '@/types/studio';
import { SlideOver } from '@/components/ui/SlideOver';
import { Modal } from '@/components/ui/Modal';

interface BreakdownRow {
  id: string;
  label: string;
  sublabel: string;
  level: 'region' | 'branch' | 'team' | 'user' | 'course';
  learnersCount: number;
  completionPct: number;
  quizScore: number;
  watchHours: number;
  compliantPct: number;
  userRef?: OrgUser;
}

interface ReportCanvasProps {
  filters: ReportFilterState;
  onDrillDown: (patch: Partial<ReportFilterState>) => void;
  tenants: Tenant[];
  regions: Region[];
  branches: Branch[];
  teams: Team[];
  users: OrgUser[];
  onExportAction: (format: 'CSV' | 'PDF') => void;
  onScheduleReport: (cadence: string, recipient: string) => void;
}

function summarizeUsers(list: OrgUser[]) {
  if (list.length === 0) {
    return {
      learnersCount: 0,
      completionPct: 0,
      quizScore: 0,
      watchHours: 0,
      compliantPct: 0,
    };
  }
  const completionPct = Math.round(
    list.reduce((s, u) => s + u.avgCompletionPct, 0) / list.length
  );
  const quizScore = Math.round(
    list.reduce((s, u) => s + u.avgQuizScore, 0) / list.length
  );
  const watchHours = Number(
    list.reduce((s, u) => s + u.watchHours, 0).toFixed(1)
  );
  const compliantCount = list.filter((u) => u.complianceStatus === 'Compliant').length;
  const compliantPct = Math.round((compliantCount / list.length) * 100);
  return {
    learnersCount: list.length,
    completionPct,
    quizScore,
    watchHours,
    compliantPct,
  };
}

export function ReportCanvas({
  filters,
  onDrillDown,
  tenants,
  regions,
  branches,
  teams,
  users,
  onExportAction,
  onScheduleReport,
}: ReportCanvasProps) {
  const [selectedUserDrawer, setSelectedUserDrawer] = useState<OrgUser | null>(null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [cadence, setCadence] = useState('Weekly (Monday 08:00)');
  const [recipientEmail, setRecipientEmail] = useState('leadership@apexlogistics.io');

  const activeTenant = tenants.find((t) => t.id === filters.tenantId);
  const activeRegion = regions.find((r) => r.id === filters.regionId);
  const activeBranch = branches.find((b) => b.id === filters.branchId);
  const activeTeam = teams.find((t) => t.id === filters.teamId);
  const activeUser = users.find((u) => u.id === filters.userId);

  const scopedUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.tenantId !== filters.tenantId) return false;
      if (filters.regionId !== 'ALL' && u.regionId !== filters.regionId) return false;
      if (filters.branchId !== 'ALL' && u.branchId !== filters.branchId) return false;
      if (filters.teamId !== 'ALL' && u.teamId !== filters.teamId) return false;
      if (filters.userId !== 'ALL' && u.id !== filters.userId) return false;
      if (
        filters.courseId !== 'ALL' &&
        !u.courseProgress.some((c) => c.courseId === filters.courseId)
      ) {
        return false;
      }
      return true;
    });
  }, [users, filters]);

  const kpis = useMemo(() => summarizeUsers(scopedUsers), [scopedUsers]);

  const complianceCounts = useMemo(() => {
    const compliant = scopedUsers.filter((u) => u.complianceStatus === 'Compliant').length;
    const atRisk = scopedUsers.filter((u) => u.complianceStatus === 'At Risk').length;
    const overdue = scopedUsers.filter((u) => u.complianceStatus === 'Overdue').length;
    return { compliant, atRisk, overdue };
  }, [scopedUsers]);

  // Determine the next level down for comparison chart & drill-down table
  const breakdown: { nextLevelLabel: string; rows: BreakdownRow[] } = useMemo(() => {
    if (filters.userId !== 'ALL' && activeUser) {
      const rows: BreakdownRow[] = activeUser.courseProgress.map((cp) => ({
        id: cp.courseId,
        label: cp.courseTitle,
        sublabel: `${cp.status} • Last active ${cp.lastActivity}`,
        level: 'course',
        learnersCount: 1,
        completionPct: cp.completionPct,
        quizScore: cp.quizScore,
        watchHours: Number((cp.watchMinutes / 60).toFixed(1)),
        compliantPct: cp.status === 'Completed' ? 100 : 0,
      }));
      return { nextLevelLabel: 'Individual Course Breakdown', rows };
    }

    if (filters.teamId !== 'ALL') {
      const rows: BreakdownRow[] = scopedUsers.map((u) => ({
        id: u.id,
        label: u.name,
        sublabel: `${u.jobTitle} • ${u.role}`,
        level: 'user',
        learnersCount: 1,
        completionPct: u.avgCompletionPct,
        quizScore: u.avgQuizScore,
        watchHours: u.watchHours,
        compliantPct: u.complianceStatus === 'Compliant' ? 100 : 0,
        userRef: u,
      }));
      return { nextLevelLabel: 'Team Learners', rows };
    }

    if (filters.branchId !== 'ALL') {
      const childTeams = teams.filter((t) => t.branchId === filters.branchId);
      const rows: BreakdownRow[] = childTeams.map((tm) => {
        const tmUsers = scopedUsers.filter((u) => u.teamId === tm.id);
        const s = summarizeUsers(tmUsers);
        return {
          id: tm.id,
          label: tm.name,
          sublabel: `${tm.department} • Lead: ${tm.leadName}`,
          level: 'team',
          ...s,
        };
      });
      return { nextLevelLabel: 'Teams in Branch', rows };
    }

    if (filters.regionId !== 'ALL') {
      const childBranches = branches.filter((b) => b.regionId === filters.regionId);
      const rows: BreakdownRow[] = childBranches.map((br) => {
        const brUsers = scopedUsers.filter((u) => u.branchId === br.id);
        const s = summarizeUsers(brUsers);
        return {
          id: br.id,
          label: br.name,
          sublabel: `${br.city} • Mgr: ${br.managerName}`,
          level: 'branch',
          ...s,
        };
      });
      return { nextLevelLabel: 'Branches in Region', rows };
    }

    const childRegions = regions.filter((r) => r.tenantId === filters.tenantId);
    const rows: BreakdownRow[] = childRegions.map((reg) => {
      const regUsers = scopedUsers.filter((u) => u.regionId === reg.id);
      const s = summarizeUsers(regUsers);
      return {
        id: reg.id,
        label: reg.name,
        sublabel: `${reg.code} • Lead: ${reg.leadName}`,
        level: 'region',
        ...s,
      };
    });
    return { nextLevelLabel: 'Regions in Tenant', rows };
  }, [filters, activeUser, scopedUsers, teams, branches, regions]);

  const metricBarValue = (row: BreakdownRow) => {
    if (filters.reportType === 'Quiz Performance') return row.quizScore;
    if (filters.reportType === 'Engagement & Watch Time') {
      const maxHours = Math.max(...breakdown.rows.map((r) => r.watchHours), 1);
      return Math.round((row.watchHours / maxHours) * 100);
    }
    return row.completionPct;
  };

  const metricDisplayLabel = (row: BreakdownRow) => {
    if (filters.reportType === 'Quiz Performance') return `${row.quizScore}%`;
    if (filters.reportType === 'Engagement & Watch Time') return `${row.watchHours}h`;
    return `${row.completionPct}%`;
  };

  const handleRowClick = (row: BreakdownRow) => {
    if (row.level === 'region') {
      onDrillDown({ regionId: row.id, branchId: 'ALL', teamId: 'ALL', userId: 'ALL' });
    } else if (row.level === 'branch') {
      onDrillDown({ branchId: row.id, teamId: 'ALL', userId: 'ALL' });
    } else if (row.level === 'team') {
      onDrillDown({ teamId: row.id, userId: 'ALL' });
    } else if (row.level === 'user' && row.userRef) {
      setSelectedUserDrawer(row.userRef);
    }
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Export Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/60 border border-slate-800/80 rounded-2xl px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-500 mr-1">Active Scope:</span>
          <button
            onClick={() =>
              onDrillDown({ regionId: 'ALL', branchId: 'ALL', teamId: 'ALL', userId: 'ALL' })
            }
            className="font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
          >
            {activeTenant?.name ?? 'Tenant'}
          </button>

          {activeRegion && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <button
                onClick={() => onDrillDown({ branchId: 'ALL', teamId: 'ALL', userId: 'ALL' })}
                className="font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
              >
                {activeRegion.name}
              </button>
            </>
          )}

          {activeBranch && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <button
                onClick={() => onDrillDown({ teamId: 'ALL', userId: 'ALL' })}
                className="font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
              >
                {activeBranch.name}
              </button>
            </>
          )}

          {activeTeam && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <button
                onClick={() => onDrillDown({ userId: 'ALL' })}
                className="font-semibold text-amber-300 hover:text-amber-200 transition-colors"
              >
                {activeTeam.name}
              </button>
            </>
          )}

          {activeUser && (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
              <span className="font-semibold text-rose-300">{activeUser.name}</span>
            </>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onExportAction('CSV')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            Export CSV
          </button>
          <button
            onClick={() => onExportAction('PDF')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 transition-colors"
          >
            <FileText className="w-3.5 h-3.5 text-rose-400" />
            Export PDF
          </button>
          <button
            onClick={() => setScheduleOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-xs font-medium text-indigo-300 transition-colors"
          >
            <CalendarClock className="w-3.5 h-3.5" />
            Schedule
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Learners in Scope</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{kpis.learnersCount}</div>
          <div className="text-[11px] text-slate-500 mt-1">{filters.dateRange}</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Completion Rate</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400 mt-2">{kpis.completionPct}%</div>
          <div className="text-[11px] text-slate-500 mt-1">Across assigned courses</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Avg. Quiz Score</span>
            <Award className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400 mt-2">{kpis.quizScore}%</div>
          <div className="text-[11px] text-slate-500 mt-1">Passing threshold: 80%</div>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Watch Time</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{kpis.watchHours}h</div>
          <div className="text-[11px] text-slate-500 mt-1">Video lessons streamed</div>
        </div>

        <div className="glass-card rounded-2xl p-4 col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Compliance Rate</span>
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white mt-2">{kpis.compliantPct}%</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {complianceCounts.compliant} of {kpis.learnersCount} compliant
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Comparison Bar Chart */}
        <div className="xl:col-span-2 glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                {breakdown.nextLevelLabel} — {filters.reportType}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any bar or table row below to drill down to the next organizational level.
              </p>
            </div>
            <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
              {breakdown.rows.length} items
            </span>
          </div>

          {breakdown.rows.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No records match the current hierarchy filter. Try expanding your scope or adding
              learners in Tenants & Users.
            </div>
          ) : (
            <div className="space-y-3.5 pt-1">
              {breakdown.rows.map((row) => {
                const pct = metricBarValue(row);
                return (
                  <button
                    key={row.id}
                    onClick={() => handleRowClick(row)}
                    className="w-full text-left group space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-200 group-hover:text-indigo-300 transition-colors flex items-center gap-1.5">
                        {row.label}
                        {row.level !== 'course' && (
                          <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-indigo-400" />
                        )}
                      </span>
                      <span className="font-mono font-semibold text-slate-200">
                        {metricDisplayLabel(row)}
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Compliance Breakdown Card */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-sm font-semibold text-white">Compliance Status Mix</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Distribution of learners in selected scope
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                label: 'Compliant',
                count: complianceCounts.compliant,
                color: 'bg-emerald-500',
                text: 'text-emerald-400',
              },
              {
                label: 'At Risk',
                count: complianceCounts.atRisk,
                color: 'bg-amber-500',
                text: 'text-amber-300',
              },
              {
                label: 'Overdue',
                count: complianceCounts.overdue,
                color: 'bg-rose-500',
                text: 'text-rose-400',
              },
            ].map((item) => {
              const pct = kpis.learnersCount
                ? Math.round((item.count / kpis.learnersCount) * 100)
                : 0;
              return (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-300 font-medium">{item.label}</span>
                    <span className={`font-mono font-semibold ${item.text}`}>
                      {item.count} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 leading-relaxed">
            Tip: Narrowing down to <span className="text-slate-200 font-medium">Team</span> and
            clicking a learner opens their full course-by-course transcript.
          </div>
        </div>
      </div>

      {/* Interactive Drill-Down Table */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-white">
              Detailed Breakdown — {breakdown.nextLevelLabel}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Select a row to drill deeper or inspect learner transcript
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/60 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-3 px-6 font-semibold">Entity / Name</th>
                <th className="py-3 px-4 font-semibold">Learners</th>
                <th className="py-3 px-4 font-semibold">Completion</th>
                <th className="py-3 px-4 font-semibold">Avg. Quiz</th>
                <th className="py-3 px-4 font-semibold">Watch Hours</th>
                <th className="py-3 px-4 font-semibold">Compliance</th>
                <th className="py-3 px-6 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-xs">
              {breakdown.rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => handleRowClick(row)}
                  className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                >
                  <td className="py-3.5 px-6">
                    <div className="font-semibold text-white">{row.label}</div>
                    <div className="text-[11px] text-slate-400">{row.sublabel}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">{row.learnersCount}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-500"
                          style={{ width: `${row.completionPct}%` }}
                        />
                      </div>
                      <span className="font-mono text-slate-200">{row.completionPct}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-cyan-300">{row.quizScore}%</td>
                  <td className="py-3.5 px-4 font-mono text-slate-300">{row.watchHours}h</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        row.compliantPct >= 80
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : row.compliantPct >= 50
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {row.compliantPct}%
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-right">
                    {row.level !== 'course' && (
                      <span className="inline-flex items-center gap-1 text-indigo-400 font-medium">
                        {row.level === 'user' ? 'Transcript' : 'Drill Down'}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Training Transcript Slide-Over */}
      <SlideOver
        open={Boolean(selectedUserDrawer)}
        onClose={() => setSelectedUserDrawer(null)}
        title={selectedUserDrawer?.name ?? ''}
        subtitle={
          selectedUserDrawer
            ? `${selectedUserDrawer.jobTitle} • ${selectedUserDrawer.email}`
            : ''
        }
      >
        {selectedUserDrawer && (
          <div className="space-y-6">
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                <div className="text-[11px] text-slate-400">Completion</div>
                <div className="text-lg font-bold text-emerald-400 mt-1">
                  {selectedUserDrawer.avgCompletionPct}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                <div className="text-[11px] text-slate-400">Quiz Avg</div>
                <div className="text-lg font-bold text-cyan-400 mt-1">
                  {selectedUserDrawer.avgQuizScore}%
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                <div className="text-[11px] text-slate-400">Watch Time</div>
                <div className="text-lg font-bold text-white mt-1">
                  {selectedUserDrawer.watchHours}h
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Course Transcript ({selectedUserDrawer.courseProgress.length})
              </h4>
              {selectedUserDrawer.courseProgress.map((cp) => (
                <div
                  key={cp.courseId}
                  className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-indigo-400 shrink-0" />
                      <span className="text-xs font-semibold text-white">{cp.courseTitle}</span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${
                        cp.status === 'Completed'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : cp.status === 'Overdue'
                          ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {cp.status}
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
                      style={{ width: `${cp.completionPct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      Progress: <strong className="text-slate-200">{cp.completionPct}%</strong> • Quiz:{' '}
                      <strong className="text-cyan-300">{cp.quizScore}%</strong>
                    </span>
                    <span>
                      {cp.certificateIssued ? 'Certificate Issued' : cp.lastActivity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </SlideOver>

      {/* Schedule Report Modal */}
      <Modal
        open={scheduleOpen}
        onClose={() => setScheduleOpen(false)}
        title="Schedule Automated Hierarchy Report"
        subtitle="Send recurring PDF/CSV snapshots for the active Tenant → User scope."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onScheduleReport(cadence, recipientEmail);
            setScheduleOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Delivery Cadence
            </label>
            <select
              value={cadence}
              onChange={(e) => setCadence(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option>Daily (08:00 UTC)</option>
              <option>Weekly (Monday 08:00)</option>
              <option>Monthly (1st of Month)</option>
              <option>Quarterly Executive Digest</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Recipient Distribution Email
            </label>
            <input
              type="email"
              required
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setScheduleOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Save Schedule
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
