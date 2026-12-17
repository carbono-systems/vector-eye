'use client';

import React, { useState, useEffect } from 'react';
import { Building2 } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { TenantCardsPanel } from '@/components/organization/TenantCardsPanel';
import {
  OrgHierarchyTree,
  SelectedOrgNode,
} from '@/components/organization/OrgHierarchyTree';
import { UserDirectoryPanel } from '@/components/organization/UserDirectoryPanel';

export default function OrganizationPage() {
  const {
    tenants,
    regions,
    branches,
    teams,
    users,
    courses,
    activeTenantId,
    setActiveTenantId,
    createTenant,
    updateTenant,
    deleteTenant,
    createRegion,
    createBranch,
    createTeam,
    deleteRegion,
    deleteBranch,
    deleteTeam,
    createUser,
    updateUser,
    deleteUser,
    assignCourseToUsers,
  } = useAppState();

  const [selectedNode, setSelectedNode] = useState<SelectedOrgNode>({
    level: 'tenant',
    id: activeTenantId || tenants[0]?.id || '',
  });

  const activeTenant = tenants.find((t) => t.id === activeTenantId) ?? tenants[0];

  useEffect(() => {
    if (activeTenant) {
      setSelectedNode({ level: 'tenant', id: activeTenant.id });
    }
  }, [activeTenant?.id]);

  if (!activeTenant) return null;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
          <Building2 className="w-6 h-6 text-indigo-400" />
          Tenants, Organization Hierarchy & Users
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Create and manage isolated Tenants, build Regions, Branches, and Teams, and provision
          users across your organization.
        </p>
      </div>

      {/* Tenant Cards */}
      <TenantCardsPanel
        tenants={tenants}
        selectedTenantId={activeTenant.id}
        onSelectTenant={(id) => {
          setActiveTenantId(id);
          setSelectedNode({ level: 'tenant', id });
        }}
        users={users}
        regions={regions}
        onCreateTenant={createTenant}
        onUpdateTenant={updateTenant}
        onDeleteTenant={deleteTenant}
      />

      {/* Split Workspace: Org Tree + User Directory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4">
          <OrgHierarchyTree
            tenant={activeTenant}
            regions={regions}
            branches={branches}
            teams={teams}
            users={users}
            selectedNode={selectedNode}
            onSelectNode={setSelectedNode}
            onCreateRegion={createRegion}
            onCreateBranch={createBranch}
            onCreateTeam={createTeam}
            onDeleteRegion={deleteRegion}
            onDeleteBranch={deleteBranch}
            onDeleteTeam={deleteTeam}
          />
        </div>

        <div className="lg:col-span-8">
          <UserDirectoryPanel
            tenant={activeTenant}
            tenants={tenants}
            regions={regions}
            branches={branches}
            teams={teams}
            users={users}
            courses={courses}
            selectedNode={selectedNode}
            onCreateUser={createUser}
            onUpdateUser={updateUser}
            onDeleteUser={deleteUser}
            onAssignCourseToUsers={assignCourseToUsers}
          />
        </div>
      </div>
    </div>
  );
}
