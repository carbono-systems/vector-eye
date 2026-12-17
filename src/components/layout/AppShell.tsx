'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BarChart3,
  Building2,
  Video,
  Sparkles,
  Bell,
  ChevronDown,
  Menu,
  X,
  CheckCircle2,
  AlertTriangle,
  Info,
  PanelLeftClose,
  PanelLeftOpen,
  Layers,
} from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';

const NAV_ITEMS = [
  {
    href: '/',
    label: 'Overview',
    description: 'Executive Summary',
    icon: LayoutDashboard,
  },
  {
    href: '/reports',
    label: 'Hierarchy Reports',
    description: 'Tenant → User Analytics',
    icon: BarChart3,
  },
  {
    href: '/organization',
    label: 'Tenants & Users',
    description: 'Org Tree & Directory',
    icon: Building2,
  },
  {
    href: '/courses',
    label: 'AI Video Studio',
    description: 'Prompt-to-Course',
    icon: Video,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    tenants,
    activeTenantId,
    setActiveTenantId,
    users,
    courses,
    toasts,
    dismissToast,
  } = useAppState();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const activeTenant = tenants.find((t) => t.id === activeTenantId) ?? tenants[0];
  const activeTenantUsersCount = users.filter((u) => u.tenantId === activeTenant?.id).length;

  return (
    <div className="min-h-screen flex bg-[#0B0F19] text-slate-100">
      {/* Mobile Sidebar Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen flex flex-col border-r border-slate-800/80 bg-[#0D1220]/95 backdrop-blur-xl transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-64'
        } ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
          <Link href="/" className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-brand-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0">
              <Layers className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="font-bold text-sm tracking-tight text-white flex items-center gap-1.5">
                  VectorEye
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    STUDIO
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 truncate">Multi-Tenant LMS & AI</p>
              </div>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Create CTA */}
        <div className="p-3">
          <Link
            href="/courses?new=1"
            onClick={() => setMobileOpen(false)}
            className={`w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white font-semibold text-xs py-2.5 px-3 shadow-lg shadow-indigo-500/20 transition-all ${
              collapsed ? 'px-0' : ''
            }`}
            title="Create AI Video Course"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            {!collapsed && <span>New AI Video Course</span>}
          </Link>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-2 space-y-1.5 overflow-y-auto">
          {!collapsed && (
            <div className="px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </div>
          )}
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-all ${
                  isActive
                    ? 'bg-indigo-500/15 border-indigo-500/40 text-white shadow-sm shadow-indigo-500/10'
                    : 'border-transparent text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                }`}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
                  }`}
                />
                {!collapsed && (
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium leading-none">{item.label}</div>
                    <div className="text-[11px] text-slate-500 mt-1 truncate">
                      {item.description}
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Active Tenant Card + Collapse Toggle */}
        <div className="p-3 border-t border-slate-800/80 space-y-2">
          {!collapsed && activeTenant && (
            <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
              <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                <span>Active Context</span>
                <span className="text-emerald-400">{activeTenant.plan}</span>
              </div>
              <div className="font-semibold text-slate-100 mt-1 truncate">{activeTenant.name}</div>
              <div className="text-[11px] text-slate-400 mt-0.5 flex items-center justify-between">
                <span>{activeTenantUsersCount} learners</span>
                <span>{courses.length} courses</span>
              </div>
            </div>
          )}

          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex w-full items-center justify-center gap-2 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <>
                <PanelLeftClose className="w-4 h-4" />
                <span>Collapse Sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 sticky top-0 z-30 border-b border-slate-800/80 bg-[#0B0F19]/85 backdrop-blur-xl px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Tenant Switcher */}
            <div className="flex items-center gap-2">
              <span className="hidden sm:inline text-xs text-slate-500 font-medium">Tenant:</span>
              <div className="relative">
                <select
                  value={activeTenantId}
                  onChange={(e) => setActiveTenantId(e.target.value)}
                  className="appearance-none bg-slate-900/90 border border-slate-700/80 hover:border-indigo-500/50 rounded-xl pl-3 pr-8 py-1.5 text-xs font-medium text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.plan})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Hierarchy Indicator Pill */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/70 border border-slate-800 text-[11px] text-slate-400">
              <span className="text-indigo-400 font-medium">Tenant</span>
              <span>›</span>
              <span>Region</span>
              <span>›</span>
              <span>Branch</span>
              <span>›</span>
              <span>Team</span>
              <span>›</span>
              <span className="text-cyan-400 font-medium">User</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl border border-slate-700/80 shadow-2xl p-4 z-50">
                  <div className="flex items-center justify-between pb-2.5 border-b border-slate-800">
                    <span className="text-xs font-semibold text-white">Studio Activity</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300"
                    >
                      Close
                    </button>
                  </div>
                  <div className="divide-y divide-slate-800/70 mt-1 text-xs">
                    <div className="py-2.5">
                      <p className="text-slate-200 font-medium">Q4 Compliance Report Ready</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Apex Global North America rollup generated (88% completion).
                      </p>
                    </div>
                    <div className="py-2.5">
                      <p className="text-slate-200 font-medium">HD Render Completed</p>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Zero-Trust Cybersecurity Module 1 video scenes compiled.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shadow">
                EV
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-semibold text-slate-100">Elena Vance</div>
                <div className="text-[10px] text-slate-400">Platform Admin</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pointer-events-auto glass-panel rounded-xl border border-slate-700/80 shadow-2xl p-3.5 flex items-start gap-3"
          >
            {toast.variant === 'warning' ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : toast.variant === 'info' ? (
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-white">{toast.title}</div>
              {toast.description && (
                <div className="text-[11px] text-slate-400 mt-0.5">{toast.description}</div>
              )}
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-500 hover:text-slate-300"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
