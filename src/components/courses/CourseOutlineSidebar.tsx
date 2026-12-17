'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  PlayCircle,
  Plus,
  Clock,
  CheckCircle2,
  Send,
  Globe,
} from 'lucide-react';
import { VideoCourse, Tenant } from '@/types/studio';
import { Modal } from '@/components/ui/Modal';

interface CourseOutlineSidebarProps {
  course: VideoCourse;
  activeLessonId: string;
  onSelectLesson: (lessonId: string) => void;
  onAddModule: (title: string, description: string) => void;
  onAddLesson: (moduleId: string, title: string) => void;
  onTogglePublish: () => void;
  tenants: Tenant[];
  onAssignToTenant: (tenantId: string) => void;
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function CourseOutlineSidebar({
  course,
  activeLessonId,
  onSelectLesson,
  onAddModule,
  onAddLesson,
  onTogglePublish,
  tenants,
  onAssignToTenant,
}: CourseOutlineSidebarProps) {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({});
  const [addModOpen, setAddModOpen] = useState(false);
  const [modTitle, setModTitle] = useState('');
  const [modDesc, setModDesc] = useState('');

  const [addLessonTargetMod, setAddLessonTargetMod] = useState<string | null>(null);
  const [lessonTitle, setLessonTitle] = useState('');

  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedTenantId, setSelectedTenantId] = useState(tenants[0]?.id ?? '');

  const totalSec = course.modules.reduce(
    (s, m) => s + m.lessons.reduce((ls, l) => ls + l.durationSec, 0),
    0
  );
  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0);

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col gap-4 h-full">
      {/* Course Meta Header */}
      <div className="space-y-2.5 pb-3 border-b border-slate-800/80">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
              course.status === 'Published'
                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
            }`}
          >
            {course.status}
          </span>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
            <Clock className="w-3 h-3 text-cyan-400" />
            {Math.round(totalSec / 60)}m • {totalLessons} lessons
          </span>
        </div>

        <h2 className="text-sm font-bold text-white leading-snug">{course.title}</h2>
        <p className="text-[11px] text-slate-400 line-clamp-2">{course.subtitle}</p>

        <div className="flex items-center gap-2 pt-1">
          <button
            onClick={onTogglePublish}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] font-semibold text-white transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            {course.status === 'Published' ? 'Set Draft' : 'Publish Course'}
          </button>
          <button
            onClick={() => setAssignModalOpen(true)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/40 text-[11px] font-semibold text-indigo-300 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Assign Tenant
          </button>
        </div>
      </div>

      {/* Curriculum Outline */}
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Course Curriculum ({course.modules.length})
        </span>
        <button
          onClick={() => {
            setModTitle('');
            setModDesc('');
            setAddModOpen(true);
          }}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
        >
          <Plus className="w-3.5 h-3.5" />
          Module
        </button>
      </div>

      <div className="space-y-2.5 overflow-y-auto pr-1 flex-1">
        {course.modules.map((mod) => {
          const isOpen = expandedModules[mod.id] ?? true;
          return (
            <div
              key={mod.id}
              className="rounded-xl bg-slate-900/60 border border-slate-800/80 overflow-hidden"
            >
              <div className="px-3 py-2.5 flex items-start justify-between gap-2">
                <button
                  onClick={() =>
                    setExpandedModules((p) => ({ ...p, [mod.id]: !isOpen }))
                  }
                  className="flex items-start gap-1.5 text-left flex-1 min-w-0"
                >
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-100 leading-snug">
                      {mod.title}
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {mod.lessons.length} video lesson(s)
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setLessonTitle('');
                    setAddLessonTargetMod(mod.id);
                  }}
                  className="p-1 rounded-md text-slate-400 hover:text-cyan-300 hover:bg-slate-800"
                  title="Add Lesson"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {isOpen && (
                <div className="border-t border-slate-800/70 divide-y divide-slate-800/50">
                  {mod.lessons.map((les) => {
                    const active = les.id === activeLessonId;
                    return (
                      <button
                        key={les.id}
                        onClick={() => onSelectLesson(les.id)}
                        className={`w-full px-3 py-2.5 flex items-start gap-2.5 text-left transition-colors ${
                          active
                            ? 'bg-indigo-500/15 border-l-2 border-l-indigo-400'
                            : 'hover:bg-slate-800/40'
                        }`}
                      >
                        <PlayCircle
                          className={`w-4 h-4 mt-0.5 shrink-0 ${
                            active ? 'text-indigo-400' : 'text-slate-500'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div
                            className={`text-xs font-medium leading-snug ${
                              active ? 'text-white' : 'text-slate-300'
                            }`}
                          >
                            {les.title}
                          </div>
                          <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                            <span className="font-mono">{formatDuration(les.durationSec)}</span>
                            <span
                              className={`inline-flex items-center gap-0.5 ${
                                les.renderStatus === 'HD Ready'
                                  ? 'text-emerald-400'
                                  : 'text-amber-300'
                              }`}
                            >
                              {les.renderStatus === 'HD Ready' && (
                                <CheckCircle2 className="w-2.5 h-2.5" />
                              )}
                              {les.renderStatus}
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Module Modal */}
      <Modal
        open={addModOpen}
        onClose={() => setAddModOpen(false)}
        title="Add Course Module"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!modTitle.trim()) return;
            onAddModule(modTitle.trim(), modDesc.trim());
            setAddModOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Module Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Module 3: Incident Escalation Drills"
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Description</label>
            <input
              type="text"
              placeholder="Short summary of learning outcomes..."
              value={modDesc}
              onChange={(e) => setModDesc(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModOpen(false)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Add Module
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Lesson Modal */}
      <Modal
        open={Boolean(addLessonTargetMod)}
        onClose={() => setAddLessonTargetMod(null)}
        title="Add Video Lesson"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!addLessonTargetMod || !lessonTitle.trim()) return;
            onAddLesson(addLessonTargetMod, lessonTitle.trim());
            setAddLessonTargetMod(null);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Lesson Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Live Escalation Triage Walkthrough"
              value={lessonTitle}
              onChange={(e) => setLessonTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddLessonTargetMod(null)}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Draft Lesson
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Tenant Modal */}
      <Modal
        open={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title="Assign Video Course to Tenant"
        subtitle="Enroll all active learners in the chosen organization."
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onAssignToTenant(selectedTenantId);
            setAssignModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Target Tenant
            </label>
            <select
              value={selectedTenantId}
              onChange={(e) => setSelectedTenantId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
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
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white"
            >
              Enroll Tenant
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
