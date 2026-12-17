export type HierarchyLevel = 'tenant' | 'region' | 'branch' | 'team' | 'user';

export type PlanTier = 'Enterprise' | 'Growth' | 'Starter';
export type EntityStatus = 'Active' | 'Trial' | 'Suspended' | 'Invited';

export interface Tenant {
  id: string;
  name: string;
  industry: string;
  domain: string;
  plan: PlanTier;
  status: 'Active' | 'Trial' | 'Suspended';
  seatQuota: number;
  adminEmail: string;
  accentColor: string;
  createdAt: string;
}

export interface Region {
  id: string;
  tenantId: string;
  name: string;
  code: string;
  leadName: string;
}

export interface Branch {
  id: string;
  tenantId: string;
  regionId: string;
  name: string;
  city: string;
  managerName: string;
}

export interface Team {
  id: string;
  tenantId: string;
  regionId: string;
  branchId: string;
  name: string;
  department: string;
  leadName: string;
}

export type UserRole =
  | 'Org Admin'
  | 'Regional Manager'
  | 'Branch Lead'
  | 'Team Lead'
  | 'Learner';

export interface UserCourseProgress {
  courseId: string;
  courseTitle: string;
  completionPct: number;
  quizScore: number;
  watchMinutes: number;
  status: 'Completed' | 'In Progress' | 'Overdue' | 'Not Started';
  lastActivity: string;
  certificateIssued: boolean;
}

export interface OrgUser {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: UserRole;
  status: 'Active' | 'Invited' | 'Suspended';
  tenantId: string;
  regionId: string;
  branchId: string;
  teamId: string;
  jobTitle: string;
  avgCompletionPct: number;
  avgQuizScore: number;
  watchHours: number;
  complianceStatus: 'Compliant' | 'At Risk' | 'Overdue';
  courseProgress: UserCourseProgress[];
  joinedAt: string;
}

export type ReportType =
  | 'Completion & Compliance'
  | 'Engagement & Watch Time'
  | 'Quiz Performance';

export type DateRangePreset = 'Last 7 Days' | 'Last 30 Days' | 'Q4 2026' | 'Year to Date';

export interface ReportFilterState {
  tenantId: string;
  regionId: string; // 'ALL' or region id
  branchId: string; // 'ALL' or branch id
  teamId: string;   // 'ALL' or team id
  userId: string;   // 'ALL' or user id
  reportType: ReportType;
  courseId: string; // 'ALL' or course id
  dateRange: DateRangePreset;
}

export interface SavedReportSnapshot {
  id: string;
  title: string;
  scopePath: string;
  reportType: ReportType;
  generatedAt: string;
  completionPct: number;
  learnerCount: number;
}

export type SceneLayout =
  | 'Title & Presenter'
  | 'Split Slide + Avatar'
  | 'Data Graphic Focus'
  | 'Interactive Scenario';

export interface StoryboardScene {
  id: string;
  title: string;
  startSec: number;
  durationSec: number;
  layout: SceneLayout;
  headline: string;
  bulletPoints: string[];
  visualCue: string;
  narration: string;
  accentTag: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CourseLesson {
  id: string;
  title: string;
  durationSec: number;
  renderStatus: 'HD Ready' | 'Draft';
  summary: string;
  keyTakeaways: string[];
  scenes: StoryboardScene[];
  quiz: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  title: string;
  description: string;
  lessons: CourseLesson[];
}

export interface VideoCourse {
  id: string;
  title: string;
  subtitle: string;
  promptUsed: string;
  category: string;
  status: 'Published' | 'Draft';
  avatarStyle: string;
  voiceTone: string;
  visualTheme: 'Dark Tech' | 'Corporate Clean' | 'Motion Infographic';
  targetTenantIds: string[];
  createdAt: string;
  modules: CourseModule[];
}

export interface CoursePromptConfig {
  prompt: string;
  depth: 'Quick (3 Modules)' | 'Standard (4 Modules)' | 'Comprehensive (6 Modules)';
  avatarStyle: string;
  voiceTone: string;
  visualTheme: 'Dark Tech' | 'Corporate Clean' | 'Motion Infographic';
  targetTenantId: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: 'success' | 'info' | 'warning';
}
