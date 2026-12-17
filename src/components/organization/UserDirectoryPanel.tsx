'use client';

import React, { useState, useMemo } from 'react';
import {
  Search,
  UserPlus,
  BookPlus,
  Edit3,
  Trash2,
  ShieldAlert,
  CheckCircle2,
  Users,
} from 'lucide-react';
import {
  Tenant,
  Region,
  Branch,
  Team,
  OrgUser,
  UserRole,
  VideoCourse,
} from '@/types/studio';
import { SelectedOrgNode } from '@/components/organization/OrgHierarchyTree';
import { Modal } from '@/components/ui/Modal';

interface UserDirectoryPanelProps {
  tenant: Tenant;
  tenants: Tenant[];
  regions: Region[];
  branches: Branch[];
  teams: Team[];
  users: OrgUser[];
  courses: VideoCourse[];
  selectedNode: SelectedOrgNode;
  onCreateUser: (input: {
    name: string;
    email: string;
    role: UserRole;
    jobTitle: string;
    tenantId: string;
    regionId: string;
    branchId: string;
    teamId: string;
    assignedCourseIds: string[];
  }) => OrgUser;
  onUpdateUser: (id: string, patch: Partial<OrgUser>) => void;
  onDeleteUser: (id: string) => void;
  onAssignCourseToUsers: (userIds: string[], courseId: string) => void;
}

export function UserDirectoryPanel({
  tenant,
  tenants,
  regions,
  branches,
  teams,
  users,
  courses,
  selectedNode,
  onCreateUser,
  onUpdateUser,
  onDeleteUser,
  onAssignCourseToUsers,
}: UserDirectoryPanelProps) {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [assignCourseId, setAssignCourseId] = useState(courses[0]?.id ?? '');

  // Create/Edit User Modal state
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<OrgUser | null>(null);
  const [uName, setUName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uJobTitle, setUJobTitle] = useState('');
  const [uRole, setURole] = useState<UserRole>('Learner');
  const [uStatus, setUStatus] = useState<'Active' | 'Invited' | 'Suspended'>('Active');
  const [uTenantId, setUTenantId] = useState(tenant.id);
  const [uRegionId, setURegionId] = useState('');
  const [uBranchId, setUBranchId] = useState('');
  const [uTeamId, setUTeamId] = useState('');
  const [uCourses, setUCourses] = useState<string[]>([]);

  const scopedUsers = useMemo(() => {
    return users.filter((u) => {
      if (u.tenantId !== tenant.id) return false;
      if (selectedNode.level === 'region' && u.regionId !== selectedNode.id) return false;
      if (selectedNode.level === 'branch' && u.branchId !== selectedNode.id) return false;
      if (selectedNode.level === 'team' && u.teamId !== selectedNode.id) return false;
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.jobTitle.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [users, tenant.id, selectedNode, roleFilter, search]);

  const scopeTitle = useMemo(() => {
    if (selectedNode.level === 'region') {
      return regions.find((r) => r.id === selectedNode.id)?.name ?? 'Region';
    }
    if (selectedNode.level === 'branch') {
      return branches.find((b) => b.id === selectedNode.id)?.name ?? 'Branch';
    }
    if (selectedNode.level === 'team') {
      return teams.find((t) => t.id === selectedNode.id)?.name ?? 'Team';
    }
    return `All ${tenant.name} Users`;
  }, [selectedNode, tenant.name, regions, branches, teams]);

  const getPathLabel = (u: OrgUser) => {
    const r = regions.find((x) => x.id === u.regionId)?.code ?? '—';
    const b = branches.find((x) => x.id === u.branchId)?.name ?? '—';
    const t = teams.find((x) => x.id === u.teamId)?.name ?? '—';
    return `${r} › ${b} › ${t}`;
  };

  // Cascading selectors inside modal
  const modalRegions = regions.filter((r) => r.tenantId === uTenantId);
  const modalBranches = branches.filter((b) => b.regionId === uRegionId);
  const modalTeams = teams.filter((t) => t.branchId === uBranchId);

  const openCreateModal = () => {
    setEditingUser(null);
    setUName('');
    setUEmail('');
    setUJobTitle('');
    setURole('Learner');
    setUStatus('Active');
    setUTenantId(tenant.id);

    const firstReg = regions.find((r) => r.tenantId === tenant.id);
    const firstBr = branches.find((b) => b.regionId === firstReg?.id);
    const firstTm = teams.find((t) => t.branchId === firstBr?.id);

    setURegionId(firstReg?.id ?? '');
    setUBranchId(firstBr?.id ?? '');
    setUTeamId(firstTm?.id ?? '');
    setUCourses(courses[0] ? [courses[0].id] : []);
    setUserModalOpen(true);
  };

  const openEditModal = (u: OrgUser) => {
    setEditingUser(u);
    setUName(u.name);
    setUEmail(u.email);
    setUJobTitle(u.jobTitle);
    setURole(u.role);
    setUStatus(u.status);
    setUTenantId(u.tenantId);
    setURegionId(u.regionId);
    setUBranchId(u.branchId);
    setUTeamId(u.teamId);
    setUCourses(u.courseProgress.map((c) => c.courseId));
    setUserModalOpen(true);
  };

  const handleSaveUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uName.trim() || !uEmail.trim()) return;
    if (editingUser) {
      onUpdateUser(editingUser.id, {
        name: uName.trim(),
        email: uEmail.trim(),
        jobTitle: uJobTitle.trim(),
        role: uRole,
        status: uStatus,
        tenantId: uTenantId,
        regionId: uRegionId,
        branchId: uBranchId,
        teamId: uTeamId,
      });
    } else {
      onCreateUser({
        name: uName.trim(),
        email: uEmail.trim(),
        jobTitle: uJobTitle.trim() || 'Team Specialist',
        role: uRole,
        tenantId: uTenantId,
        regionId: uRegionId,
        branchId: uBranchId,
        teamId: uTeamId,
        assignedCourseIds: uCourses,
      });
    }
    setUserModalOpen(false);
  };

  const toggleSelectUser = (id: string) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedUserIds.length === scopedUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(scopedUsers.map((u) => u.id));
    }
  };

  return (
    <div className="glass-panel rounded-2xl flex flex-col overflow-hidden h-full">
      {/* Header & Controls */}
      <div className="p-5 border-b border-slate-800/80 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-400" />
              User Directory — {scopeTitle}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {scopedUsers.length} user(s) in current hierarchy node
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedUserIds.length > 0 && (
              <button
                onClick={() => setAssignModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-xs font-semibold text-cyan-300 transition-colors"
              >
                <BookPlus className="w-3.5 h-3.5" />
                Assign Course ({selectedUserIds.length})
              </button>
            )}
            <button
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/20 transition-all"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Create User
            </button>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by name, email, or job title..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200"
          >
            <option value="ALL">All Roles</option>
            <option value="Org Admin">Org Admin</option>
            <option value="Regional Manager">Regional Manager</option>
            <option value="Branch Lead">Branch Lead</option>
            <option value="Team Lead">Team Lead</option>
            <option value="Learner">Learner</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto flex-1">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-900/50 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-3 pl-5 pr-2 w-8">
                <input
                  type="checkbox"
                  checked={scopedUsers.length > 0 && selectedUserIds.length === scopedUsers.length}
                  onChange={toggleSelectAll}
                  className="rounded border-slate-600 bg-slate-900 accent-indigo-500"
                />
              </th>
              <th className="py-3 px-3 font-semibold">User</th>
              <th className="py-3 px-3 font-semibold">Role</th>
              <th className="py-3 px-3 font-semibold">Hierarchy Placement</th>
              <th className="py-3 px-3 font-semibold">Training</th>
              <th className="py-3 px-3 font-semibold">Status</th>
              <th className="py-3 pr-5 pl-3 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70 text-xs">
            {scopedUsers.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-slate-500">
                  No users found in this node. Click <strong className="text-slate-300">Create User</strong>{' '}
                  to provision someone here.
                </td>
              </tr>
            ) : (
              scopedUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/35 transition-colors">
                  <td className="py-3.5 pl-5 pr-2">
                    <input
                      type="checkbox"
                      checked={selectedUserIds.includes(u.id)}
                      onChange={() => toggleSelectUser(u.id)}
                      className="rounded border-slate-600 bg-slate-900 accent-indigo-500"
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500/80 to-cyan-500/80 flex items-center justify-center text-[11px] font-bold text-white shrink-0">
                        {u.initials}
                      </div>
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{u.name}</div>
                        <div className="text-[11px] text-slate-400 truncate">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-[11px] font-medium text-slate-200 whitespace-nowrap">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-[11px] text-slate-300 max-w-[220px] truncate">
                    {getPathLabel(u)}
                  </td>
                  <td className="py-3.5 px-3">
                    <div className="text-slate-200 font-mono">{u.avgCompletionPct}%</div>
                    <div className="text-[10px] text-slate-500">
                      {u.courseProgress.length} course(s)
                    </div>
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        u.status === 'Active'
                          ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                          : u.status === 'Invited'
                          ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                          : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                      }`}
                    >
                      {u.status === 'Active' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <ShieldAlert className="w-3 h-3" />
                      )}
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-5 pl-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(u)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                        title="Edit User"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => onDeleteUser(u.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
                        title="Remove User"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit User Modal */}
      <Modal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? `Edit User: ${editingUser.name}` : 'Create & Provision User'}
        subtitle="Assign user to a Tenant → Region → Branch → Team and enroll in courses."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSaveUser} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="e.g., Jordan Alvarez"
                value={uName}
                onChange={(e) => setUName(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Work Email</label>
              <input
                type="email"
                required
                placeholder="jordan@company.com"
                value={uEmail}
                onChange={(e) => setUEmail(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Job Title</label>
              <input
                type="text"
                placeholder="Security Engineer"
                value={uJobTitle}
                onChange={(e) => setUJobTitle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Platform Role</label>
              <select
                value={uRole}
                onChange={(e) => setURole(e.target.value as UserRole)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Org Admin">Org Admin</option>
                <option value="Regional Manager">Regional Manager</option>
                <option value="Branch Lead">Branch Lead</option>
                <option value="Team Lead">Team Lead</option>
                <option value="Learner">Learner</option>
              </select>
            </div>
            {editingUser && (
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Status</label>
                <select
                  value={uStatus}
                  onChange={(e) =>
                    setUStatus(e.target.value as 'Active' | 'Invited' | 'Suspended')
                  }
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="Active">Active</option>
                  <option value="Invited">Invited</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>
            )}
          </div>

          {/* Cascading Hierarchy Placement */}
          <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
              Organization Placement
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Tenant</label>
                <select
                  value={uTenantId}
                  onChange={(e) => {
                    const tid = e.target.value;
                    setUTenantId(tid);
                    const r = regions.find((x) => x.tenantId === tid);
                    const b = branches.find((x) => x.regionId === r?.id);
                    const t = teams.find((x) => x.branchId === b?.id);
                    setURegionId(r?.id ?? '');
                    setUBranchId(b?.id ?? '');
                    setUTeamId(t?.id ?? '');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Region</label>
                <select
                  value={uRegionId}
                  onChange={(e) => {
                    const rid = e.target.value;
                    setURegionId(rid);
                    const b = branches.find((x) => x.regionId === rid);
                    const t = teams.find((x) => x.branchId === b?.id);
                    setUBranchId(b?.id ?? '');
                    setUTeamId(t?.id ?? '');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  {modalRegions.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Branch</label>
                <select
                  value={uBranchId}
                  onChange={(e) => {
                    const bid = e.target.value;
                    setUBranchId(bid);
                    const t = teams.find((x) => x.branchId === bid);
                    setUTeamId(t?.id ?? '');
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  {modalBranches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Team</label>
                <select
                  value={uTeamId}
                  onChange={(e) => setUTeamId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  {modalTeams.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {!editingUser && (
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-300">
                Assign Initial Video Courses
              </label>
              <div className="grid grid-cols-1 gap-1.5 max-h-32 overflow-y-auto">
                {courses.map((c) => {
                  const checked = uCourses.includes(c.id);
                  return (
                    <label
                      key={c.id}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-slate-900/70 border border-slate-800 cursor-pointer text-xs"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setUCourses((prev) =>
                            checked ? prev.filter((x) => x !== c.id) : [...prev, c.id]
                          )
                        }
                        className="accent-indigo-500"
                      />
                      <span className="text-slate-200 truncate">{c.title}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setUserModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              {editingUser ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Assign Course Modal */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={`Assign Video Course to ${selectedUserIds.length} User(s)`}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAssignCourseToUsers(selectedUserIds, assignCourseId);
            setSelectedUserIds([]);
            setAssignModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Select Course
            </label>
            <select
              value={assignCourseId}
              onChange={(e) => setAssignCourseId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-xs font-semibold text-white"
            >
              Assign Course
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
