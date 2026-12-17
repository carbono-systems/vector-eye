'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, History } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { ReportFilterState } from '@/types/studio';
import { HierarchyFilterBar } from '@/components/reports/HierarchyFilterBar';
import { ReportCanvas } from '@/components/reports/ReportCanvas';

export default function ReportsPage() {
  const {
    tenants,
    regions,
    branches,
    teams,
    users,
    courses,
    savedReports,
    activeTenantId,
    addSavedReport,
    pushToast,
  } = useAppState();

  const [filters, setFilters] = useState<ReportFilterState>({
    tenantId: activeTenantId || tenants[0]?.id || '',
    regionId: 'ALL',
    branchId: 'ALL',
    teamId: 'ALL',
    userId: 'ALL',
    reportType: 'Completion & Compliance',
    courseId: 'ALL',
    dateRange: 'Last 30 Days',
  });

  const [isGenerating, setIsGenerating] = useState(false);

  // Sync if user changes global tenant switcher and current filter tenant no longer exists
  useEffect(() => {
    if (!tenants.some((t) => t.id === filters.tenantId) && tenants[0]) {
      setFilters((prev) => ({
        ...prev,
        tenantId: tenants[0].id,
        regionId: 'ALL',
        branchId: 'ALL',
        teamId: 'ALL',
        userId: 'ALL',
      }));
    }
  }, [tenants, filters.tenantId]);

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      const tName = tenants.find((t) => t.id === filters.tenantId)?.name ?? 'Tenant';
      const rName = regions.find((r) => r.id === filters.regionId)?.name;
      const bName = branches.find((b) => b.id === filters.branchId)?.name;
      const tmName = teams.find((t) => t.id === filters.teamId)?.name;
      const uName = users.find((u) => u.id === filters.userId)?.name;

      const scopePath = [tName, rName, bName, tmName, uName].filter(Boolean).join(' › ');
      const scoped = users.filter(
        (u) =>
          u.tenantId === filters.tenantId &&
          (filters.regionId === 'ALL' || u.regionId === filters.regionId) &&
          (filters.branchId === 'ALL' || u.branchId === filters.branchId) &&
          (filters.teamId === 'ALL' || u.teamId === filters.teamId) &&
          (filters.userId === 'ALL' || u.id === filters.userId)
      );
      const completionPct = scoped.length
        ? Math.round(scoped.reduce((s, u) => s + u.avgCompletionPct, 0) / scoped.length)
        : 0;

      addSavedReport({
        title: `${filters.reportType} Snapshot`,
        scopePath: scopePath || tName,
        reportType: filters.reportType,
        completionPct,
        learnerCount: scoped.length,
      });

      pushToast('Report generated', `Updated analytics for ${scopePath}.`);
    }, 450);
  };

  const handleReset = () => {
    setFilters((prev) => ({
      ...prev,
      regionId: 'ALL',
      branchId: 'ALL',
      teamId: 'ALL',
      userId: 'ALL',
    }));
  };

  const handleDrillDown = (patch: Partial<ReportFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleExportAction = (format: 'CSV' | 'PDF') => {
    pushToast(
      `Exporting ${format} Report`,
      `Prepared ${filters.reportType} package for download.`
    );
  };

  const handleScheduleReport = (cadence: string, recipient: string) => {
    pushToast('Report Scheduled', `${cadence} delivery configured for ${recipient}.`);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-cyan-400" />
            Hierarchy Training Reports
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate granular training, compliance, and engagement reports across Tenant → Region →
            Branch → Team → User.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300">
          <History className="w-3.5 h-3.5 text-indigo-400" />
          <span>{savedReports.length} saved snapshots</span>
        </div>
      </div>

      {/* Cascading 5-Level Filter Bar */}
      <HierarchyFilterBar
        filters={filters}
        onChange={setFilters}
        onGenerate={handleGenerate}
        onReset={handleReset}
        isGenerating={isGenerating}
        tenants={tenants}
        regions={regions}
        branches={branches}
        teams={teams}
        users={users}
        courses={courses}
      />

      {/* Live Report Canvas */}
      <ReportCanvas
        filters={filters}
        onDrillDown={handleDrillDown}
        tenants={tenants}
        regions={regions}
        branches={branches}
        teams={teams}
        users={users}
        onExportAction={handleExportAction}
        onScheduleReport={handleScheduleReport}
      />
    </div>
  );
}
