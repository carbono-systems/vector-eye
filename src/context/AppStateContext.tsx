'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Tenant,
  Region,
  Branch,
  Team,
  OrgUser,
  VideoCourse,
  SavedReportSnapshot,
  ToastMessage,
  UserRole,
  PlanTier,
} from '@/types/studio';
import {
  INITIAL_TENANTS,
  INITIAL_REGIONS,
  INITIAL_BRANCHES,
  INITIAL_TEAMS,
  INITIAL_USERS,
  INITIAL_COURSES,
  INITIAL_SAVED_REPORTS,
} from '@/data/mockData';

interface CreateTenantInput {
  name: string;
  industry: string;
  domain: string;
  plan: PlanTier;
  seatQuota: number;
  adminEmail: string;
}

interface CreateUserInput {
  name: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  tenantId: string;
  regionId: string;
  branchId: string;
  teamId: string;
  assignedCourseIds: string[];
}

interface AppStateContextValue {
  tenants: Tenant[];
  regions: Region[];
  branches: Branch[];
  teams: Team[];
  users: OrgUser[];
  courses: VideoCourse[];
  savedReports: SavedReportSnapshot[];
  activeTenantId: string;
  setActiveTenantId: (id: string) => void;
  toasts: ToastMessage[];
  pushToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;

  // Tenant & Org CRUD
  createTenant: (input: CreateTenantInput) => Tenant;
  updateTenant: (id: string, patch: Partial<Tenant>) => void;
  deleteTenant: (id: string) => void;

  createRegion: (tenantId: string, name: string, code: string, leadName: string) => Region;
  createBranch: (tenantId: string, regionId: string, name: string, city: string, managerName: string) => Branch;
  createTeam: (tenantId: string, regionId: string, branchId: string, name: string, department: string, leadName: string) => Team;
  deleteRegion: (id: string) => void;
  deleteBranch: (id: string) => void;
  deleteTeam: (id: string) => void;

  // User CRUD
  createUser: (input: CreateUserInput) => OrgUser;
  updateUser: (id: string, patch: Partial<OrgUser>) => void;
  deleteUser: (id: string) => void;
  assignCourseToUsers: (userIds: string[], courseId: string) => void;

  // Reports
  addSavedReport: (snapshot: Omit<SavedReportSnapshot, 'id' | 'generatedAt'>) => void;

  // Courses
  addCourse: (course: VideoCourse) => void;
  updateCourse: (courseId: string, patch: Partial<VideoCourse>) => void;
  updateSceneNarration: (courseId: string, lessonId: string, sceneId: string, narration: string) => void;
  addModuleToCourse: (courseId: string, title: string, description: string) => void;
  addLessonToModule: (courseId: string, moduleId: string, title: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

const ACCENT_PALETTE = ['#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [tenants, setTenants] = useState<Tenant[]>(INITIAL_TENANTS);
  const [regions, setRegions] = useState<Region[]>(INITIAL_REGIONS);
  const [branches, setBranches] = useState<Branch[]>(INITIAL_BRANCHES);
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [users, setUsers] = useState<OrgUser[]>(INITIAL_USERS);
  const [courses, setCourses] = useState<VideoCourse[]>(INITIAL_COURSES);
  const [savedReports, setSavedReports] = useState<SavedReportSnapshot[]>(INITIAL_SAVED_REPORTS);
  const [activeTenantId, setActiveTenantId] = useState<string>(INITIAL_TENANTS[0].id);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4000);
    },
    []
  );

  const createTenant = useCallback(
    (input: CreateTenantInput): Tenant => {
      const id = `ten_${Date.now().toString(36)}`;
      const newTenant: Tenant = {
        id,
        name: input.name,
        industry: input.industry,
        domain: input.domain,
        plan: input.plan,
        status: 'Active',
        seatQuota: input.seatQuota,
        adminEmail: input.adminEmail,
        accentColor: ACCENT_PALETTE[tenants.length % ACCENT_PALETTE.length],
        createdAt: new Date().toISOString().slice(0, 10),
      };
      setTenants((prev) => [newTenant, ...prev]);

      // Seed a default Region -> Branch -> Team so the tenant is immediately usable in Reports & User assignment
      const regId = `reg_${Date.now().toString(36)}`;
      const brId = `br_${Date.now().toString(36)}`;
      const tmId = `tm_${Date.now().toString(36)}`;
      setRegions((prev) => [
        ...prev,
        { id: regId, tenantId: id, name: 'Global HQ Region', code: 'HQ', leadName: 'Primary Admin' },
      ]);
      setBranches((prev) => [
        ...prev,
        { id: brId, tenantId: id, regionId: regId, name: 'Main Headquarters', city: 'New York, NY', managerName: 'Branch Admin' },
      ]);
      setTeams((prev) => [
        ...prev,
        { id: tmId, tenantId: id, regionId: regId, branchId: brId, name: 'Core Operations', department: 'Operations', leadName: 'Team Lead' },
      ]);

      pushToast('Tenant created', `${input.name} provisioned with default HQ hierarchy.`);
      return newTenant;
    },
    [tenants.length, pushToast]
  );

  const updateTenant = useCallback(
    (id: string, patch: Partial<Tenant>) => {
      setTenants((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
      pushToast('Tenant updated', 'Organization profile changes saved.');
    },
    [pushToast]
  );

  const deleteTenant = useCallback(
    (id: string) => {
      setTenants((prev) => prev.filter((t) => t.id !== id));
      setRegions((prev) => prev.filter((r) => r.tenantId !== id));
      setBranches((prev) => prev.filter((b) => b.tenantId !== id));
      setTeams((prev) => prev.filter((tm) => tm.tenantId !== id));
      setUsers((prev) => prev.filter((u) => u.tenantId !== id));
      pushToast('Tenant removed', 'Tenant and nested hierarchy deleted.', 'warning');
    },
    [pushToast]
  );

  const createRegion = useCallback(
    (tenantId: string, name: string, code: string, leadName: string): Region => {
      const reg: Region = {
        id: `reg_${Date.now().toString(36)}`,
        tenantId,
        name,
        code: code.toUpperCase(),
        leadName,
      };
      setRegions((prev) => [...prev, reg]);
      pushToast('Region added', `${name} (${reg.code}) added to tenant.`);
      return reg;
    },
    [pushToast]
  );

  const createBranch = useCallback(
    (tenantId: string, regionId: string, name: string, city: string, managerName: string): Branch => {
      const br: Branch = {
        id: `br_${Date.now().toString(36)}`,
        tenantId,
        regionId,
        name,
        city,
        managerName,
      };
      setBranches((prev) => [...prev, br]);
      pushToast('Branch added', `${name} created in ${city}.`);
      return br;
    },
    [pushToast]
  );

  const createTeam = useCallback(
    (
      tenantId: string,
      regionId: string,
      branchId: string,
      name: string,
      department: string,
      leadName: string
    ): Team => {
      const tm: Team = {
        id: `tm_${Date.now().toString(36)}`,
        tenantId,
        regionId,
        branchId,
        name,
        department,
        leadName,
      };
      setTeams((prev) => [...prev, tm]);
      pushToast('Team created', `${name} added under branch.`);
      return tm;
    },
    [pushToast]
  );

  const deleteRegion = useCallback(
    (id: string) => {
      setRegions((prev) => prev.filter((r) => r.id !== id));
      setBranches((prev) => prev.filter((b) => b.regionId !== id));
      setTeams((prev) => prev.filter((t) => t.regionId !== id));
      pushToast('Region removed', undefined, 'warning');
    },
    [pushToast]
  );

  const deleteBranch = useCallback(
    (id: string) => {
      setBranches((prev) => prev.filter((b) => b.id !== id));
      setTeams((prev) => prev.filter((t) => t.branchId !== id));
      pushToast('Branch removed', undefined, 'warning');
    },
    [pushToast]
  );

  const deleteTeam = useCallback(
    (id: string) => {
      setTeams((prev) => prev.filter((t) => t.id !== id));
      pushToast('Team removed', undefined, 'warning');
    },
    [pushToast]
  );

  const createUser = useCallback(
    (input: CreateUserInput): OrgUser => {
      const parts = input.name.trim().split(/\s+/);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : input.name.slice(0, 2).toUpperCase();

      const assignedCourses = courses.filter((c) => input.assignedCourseIds.includes(c.id));
      const newUser: OrgUser = {
        id: `usr_${Date.now().toString(36)}`,
        name: input.name,
        email: input.email,
        initials,
        role: input.role,
        status: 'Active',
        tenantId: input.tenantId,
        regionId: input.regionId,
        branchId: input.branchId,
        teamId: input.teamId,
        jobTitle: input.jobTitle || 'Team Member',
        avgCompletionPct: 0,
        avgQuizScore: 0,
        watchHours: 0,
        complianceStatus: 'At Risk',
        joinedAt: new Date().toISOString().slice(0, 10),
        courseProgress: assignedCourses.map((c) => ({
          courseId: c.id,
          courseTitle: c.title,
          completionPct: 0,
          quizScore: 0,
          watchMinutes: 0,
          status: 'Not Started',
          lastActivity: 'Just invited',
          certificateIssued: false,
        })),
      };
      setUsers((prev) => [newUser, ...prev]);
      pushToast('User provisioned', `${input.name} added to team directory.`);
      return newUser;
    },
    [courses, pushToast]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<OrgUser>) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
      pushToast('User updated', 'Member profile and org placement saved.');
    },
    [pushToast]
  );

  const deleteUser = useCallback(
    (id: string) => {
      setUsers((prev) => prev.filter((u) => u.id !== id));
      pushToast('User removed', 'Member revoked from tenant.', 'warning');
    },
    [pushToast]
  );

  const assignCourseToUsers = useCallback(
    (userIds: string[], courseId: string) => {
      const course = courses.find((c) => c.id === courseId);
      if (!course) return;
      setUsers((prev) =>
        prev.map((u) => {
          if (!userIds.includes(u.id)) return u;
          if (u.courseProgress.some((p) => p.courseId === courseId)) return u;
          return {
            ...u,
            courseProgress: [
              ...u.courseProgress,
              {
                courseId: course.id,
                courseTitle: course.title,
                completionPct: 0,
                quizScore: 0,
                watchMinutes: 0,
                status: 'Not Started',
                lastActivity: 'Assigned now',
                certificateIssued: false,
              },
            ],
          };
        })
      );
      pushToast('Course assigned', `"${course.title}" assigned to ${userIds.length} user(s).`);
    },
    [courses, pushToast]
  );

  const addSavedReport = useCallback(
    (snapshot: Omit<SavedReportSnapshot, 'id' | 'generatedAt'>) => {
      const newSnap: SavedReportSnapshot = {
        ...snapshot,
        id: `rep_${Date.now().toString(36)}`,
        generatedAt: 'Just now',
      };
      setSavedReports((prev) => [newSnap, ...prev.slice(0, 7)]);
    },
    []
  );

  const addCourse = useCallback(
    (course: VideoCourse) => {
      setCourses((prev) => [course, ...prev]);
      pushToast('AI Video Course Ready', `"${course.title}" generated with ${course.modules.length} modules.`);
    },
    [pushToast]
  );

  const updateCourse = useCallback(
    (courseId: string, patch: Partial<VideoCourse>) => {
      setCourses((prev) => prev.map((c) => (c.id === courseId ? { ...c, ...patch } : c)));
      pushToast('Course updated', 'Changes saved to studio workspace.');
    },
    [pushToast]
  );

  const updateSceneNarration = useCallback(
    (courseId: string, lessonId: string, sceneId: string, narration: string) => {
      setCourses((prev) =>
        prev.map((course) => {
          if (course.id !== courseId) return course;
          return {
            ...course,
            modules: course.modules.map((mod) => ({
              ...mod,
              lessons: mod.lessons.map((les) => {
                if (les.id !== lessonId) return les;
                return {
                  ...les,
                  scenes: les.scenes.map((sc) =>
                    sc.id === sceneId ? { ...sc, narration } : sc
                  ),
                };
              }),
            })),
          };
        })
      );
    },
    []
  );

  const addModuleToCourse = useCallback(
    (courseId: string, title: string, description: string) => {
      const modId = `mod_${Date.now().toString(36)}`;
      setCourses((prev) =>
        prev.map((course) => {
          if (course.id !== courseId) return course;
          return {
            ...course,
            modules: [
              ...course.modules,
              {
                id: modId,
                title,
                description,
                lessons: [
                  {
                    id: `les_${Date.now().toString(36)}`,
                    title: 'Introduction & Key Objectives',
                    durationSec: 120,
                    renderStatus: 'Draft',
                    summary: `Introductory video lesson for ${title}.`,
                    keyTakeaways: ['Understand core objectives', 'Prepare team workflow'],
                    scenes: [
                      {
                        id: `sc_${Date.now().toString(36)}`,
                        title: 'Module Welcome',
                        startSec: 0,
                        durationSec: 120,
                        layout: 'Title & Presenter',
                        headline: title,
                        bulletPoints: [description || 'Core concepts overview', 'Practical exercises included'],
                        visualCue: 'Clean slate opening with presenter PiP.',
                        narration: `Welcome to ${title}. In this module, we will cover the essential practices and metrics you need to succeed.`,
                        accentTag: 'New Module',
                      },
                    ],
                    quiz: [],
                  },
                ],
              },
            ],
          };
        })
      );
      pushToast('Module added', title);
    },
    [pushToast]
  );

  const addLessonToModule = useCallback(
    (courseId: string, moduleId: string, title: string) => {
      const lesId = `les_${Date.now().toString(36)}`;
      setCourses((prev) =>
        prev.map((course) => {
          if (course.id !== courseId) return course;
          return {
            ...course,
            modules: course.modules.map((mod) => {
              if (mod.id !== moduleId) return mod;
              return {
                ...mod,
                lessons: [
                  ...mod.lessons,
                  {
                    id: lesId,
                    title,
                    durationSec: 135,
                    renderStatus: 'Draft',
                    summary: `AI-drafted lesson covering ${title}.`,
                    keyTakeaways: [`Master ${title}`, 'Apply workflow standards'],
                    scenes: [
                      {
                        id: `sc_${lesId}_1`,
                        title: 'Lesson Intro',
                        startSec: 0,
                        durationSec: 65,
                        layout: 'Split Slide + Avatar',
                        headline: title,
                        bulletPoints: ['Core principles & checklist', 'Step-by-step demonstration'],
                        visualCue: 'Split glass card layout with presenter voiceover.',
                        narration: `In this lesson, we focus on ${title} and walk through practical steps your team can apply right away.`,
                        accentTag: 'Draft Scene',
                      },
                      {
                        id: `sc_${lesId}_2`,
                        title: 'Wrap-Up & Summary',
                        startSec: 65,
                        durationSec: 70,
                        layout: 'Data Graphic Focus',
                        headline: 'Summary & Action Items',
                        bulletPoints: ['Review key takeaways', 'Verify compliance status'],
                        visualCue: 'Summary badge animation.',
                        narration: `To recap ${title}, align your team on these two takeaways before moving forward.`,
                        accentTag: 'Summary',
                      },
                    ],
                    quiz: [],
                  },
                ],
              };
            }),
          };
        })
      );
      pushToast('Lesson added', title);
    },
    [pushToast]
  );

  return (
    <AppStateContext.Provider
      value={{
        tenants,
        regions,
        branches,
        teams,
        users,
        courses,
        savedReports,
        activeTenantId,
        setActiveTenantId,
        toasts,
        pushToast,
        dismissToast,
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
        addSavedReport,
        addCourse,
        updateCourse,
        updateSceneNarration,
        addModuleToCourse,
        addLessonToModule,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
