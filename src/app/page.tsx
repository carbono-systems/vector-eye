'use client';

import React from 'react';
import Link from 'next/link';
import {
  Building2,
  Users,
  BarChart3,
  Video,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Clock,
  GraduationCap,
  Layers,
  TrendingUp,
  FileSpreadsheet,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';

export default function OverviewPage() {
  const {
    tenants,
    regions,
    branches,
    teams,
    users,
    courses,
    savedReports,
    activeTenantId,
  } = useAppState();

  const activeTenant = tenants.find((t) => t.id === activeTenantId) ?? tenants[0];
  const avgCompletion = users.length
    ? Math.round(users.reduce((acc, u) => acc + u.avgCompletionPct, 0) / users.length)
    : 0;
  const totalLessons = courses.reduce(
    (sum, c) => sum + c.modules.reduce((mSum, m) => mSum + m.lessons.length, 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden border border-indigo-500/20">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-indigo-600/15 blur-3xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5" />
              VectorEye Studio • Multi-Tenant Workforce Learning
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back. Manage organizations, hierarchy reports, and AI video courses.
            </h1>
            <p className="text-sm text-slate-400">
              Currently viewing global workspace with{' '}
              <span className="text-slate-200 font-medium">{activeTenant?.name}</span> selected as
              your active tenant context.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/reports"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-white transition-colors"
            >
              <BarChart3 className="w-4 h-4 text-cyan-400" />
              Generate Report
            </Link>
            <Link
              href="/courses?new=1"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all"
            >
              <Video className="w-4 h-4" />
              Create AI Video Course
            </Link>
          </div>
        </div>
      </section>

      {/* Top KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Active Tenants
            </span>
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
              <Building2 className="w-4 h-4 text-indigo-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{tenants.length}</div>
          <p className="text-xs text-slate-400">
            {regions.length} regions • {branches.length} branches • {teams.length} teams
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Managed Learners
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <Users className="w-4 h-4 text-cyan-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{users.length}</div>
          <p className="text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" />
            {users.filter((u) => u.complianceStatus === 'Compliant').length} compliant learners
          </p>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Avg. Completion
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{avgCompletion}%</div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
              style={{ width: `${avgCompletion}%` }}
            />
          </div>
        </div>

        <div className="glass-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              AI Video Courses
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-amber-400" />
            </div>
          </div>
          <div className="text-3xl font-bold text-white">{courses.length}</div>
          <p className="text-xs text-slate-400">
            {totalLessons} interactive HD lessons synthesized
          </p>
        </div>
      </section>

      {/* Three Pillar Quick Launch Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Link
          href="/reports"
          className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-5 group"
        >
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-cyan-400" />
            </div>
            <h2 className="text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
              1. Hierarchy Training Reports
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Drill through <span className="text-slate-200">Tenant → Region → Branch → Team → User</span>{' '}
              to analyze completion rates, quiz scores, watch hours, and export compliance rollups.
            </p>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-cyan-400 pt-2 border-t border-slate-800/80">
            <span>Open Report Builder</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/organization"
          className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-5 group"
        >
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center">
              <Layers className="w-5 h-5 text-indigo-400" />
            </div>
            <h2 className="text-lg font-semibold text-white group-hover:text-indigo-300 transition-colors">
              2. Tenants, Org Tree & Users
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Create and manage enterprise Tenants, build Regions, Branches, and Teams, and
              provision learners or assign courses with full org-level scoping.
            </p>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-indigo-400 pt-2 border-t border-slate-800/80">
            <span>Manage Organizations</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>

        <Link
          href="/courses"
          className="glass-card rounded-2xl p-6 flex flex-col justify-between gap-5 group"
        >
          <div className="space-y-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
              <Video className="w-5 h-5 text-emerald-400" />
            </div>
            <h2 className="text-lg font-semibold text-white group-hover:text-emerald-300 transition-colors">
              3. Prompt-to-Video Course Studio
            </h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Describe any curriculum in natural language and generate complete multi-module video
              courses with AI storyboards, narration scripts, interactive player, and quizzes.
            </p>
          </div>
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 pt-2 border-t border-slate-800/80">
            <span>Launch Video Studio</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </Link>
      </section>

      {/* Bottom Snapshots: Recent Reports & Recent Video Courses */}
      <section className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-cyan-400" />
              <h3 className="text-sm font-semibold text-white">Recent Generated Reports</h3>
            </div>
            <Link href="/reports" className="text-xs text-indigo-400 hover:text-indigo-300">
              View all →
            </Link>
          </div>
          <div className="space-y-2.5">
            {savedReports.slice(0, 4).map((rep) => (
              <Link
                key={rep.id}
                href="/reports"
                className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:border-indigo-500/40 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-white truncate">{rep.title}</div>
                  <div className="text-[11px] text-slate-400 truncate mt-0.5">{rep.scopePath}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-emerald-400">{rep.completionPct}%</div>
                  <div className="text-[10px] text-slate-500">{rep.generatedAt}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-4 h-4 text-indigo-400" />
              <h3 className="text-sm font-semibold text-white">Recent AI Video Courses</h3>
            </div>
            <Link href="/courses" className="text-xs text-indigo-400 hover:text-indigo-300">
              Open Studio →
            </Link>
          </div>
          <div className="space-y-2.5">
            {courses.slice(0, 4).map((course) => {
              const lessonCount = course.modules.reduce((s, m) => s + m.lessons.length, 0);
              return (
                <Link
                  key={course.id}
                  href={`/courses?id=${course.id}`}
                  className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80 hover:border-indigo-500/40 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-white truncate">{course.title}</div>
                    <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                      <span>{course.modules.length} modules</span>
                      <span>•</span>
                      <span>{lessonCount} video lessons</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        course.status === 'Published'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                      }`}
                    >
                      {course.status}
                    </span>
                    <Clock className="w-3.5 h-3.5 text-slate-500" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
