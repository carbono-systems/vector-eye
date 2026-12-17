'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Video, Sparkles, BookOpen } from 'lucide-react';
import { useAppState } from '@/context/AppStateContext';
import { StoryboardScene, VideoCourse } from '@/types/studio';
import { PromptStudioModal } from '@/components/courses/PromptStudioModal';
import { CourseOutlineSidebar } from '@/components/courses/CourseOutlineSidebar';
import { VideoCoursePreviewer } from '@/components/courses/VideoCoursePreviewer';

export default function CoursesPage() {
  const {
    courses,
    tenants,
    users,
    activeTenantId,
    addCourse,
    updateCourse,
    updateSceneNarration,
    addModuleToCourse,
    addLessonToModule,
    assignCourseToUsers,
    pushToast,
  } = useAppState();

  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? '');
  const [promptModalOpen, setPromptModalOpen] = useState(false);

  const activeCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? courses[0],
    [courses, selectedCourseId]
  );

  const allLessons = useMemo(
    () => activeCourse?.modules.flatMap((m) => m.lessons) ?? [],
    [activeCourse]
  );

  const [activeLessonId, setActiveLessonId] = useState(allLessons[0]?.id ?? '');

  // Handle query params (?new=1 or ?id=...) safely on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('new') === '1') {
      setPromptModalOpen(true);
    }
    const idParam = params.get('id');
    if (idParam && courses.some((c) => c.id === idParam)) {
      setSelectedCourseId(idParam);
    }
  }, [courses]);

  // Keep activeLessonId valid whenever course changes
  useEffect(() => {
    if (!allLessons.some((l) => l.id === activeLessonId) && allLessons[0]) {
      setActiveLessonId(allLessons[0].id);
    }
  }, [allLessons, activeLessonId]);

  const activeLesson = useMemo(
    () => allLessons.find((l) => l.id === activeLessonId) ?? allLessons[0],
    [allLessons, activeLessonId]
  );

  const handleCourseGenerated = (newCourse: VideoCourse) => {
    addCourse(newCourse);
    setSelectedCourseId(newCourse.id);
    const firstLesson = newCourse.modules[0]?.lessons[0];
    if (firstLesson) setActiveLessonId(firstLesson.id);
  };

  const handleRegenerateScene = (scene: StoryboardScene) => {
    if (!activeCourse || !activeLesson) return;
    const altTake = `${scene.narration} Remember: consistent execution across every team builds measurable confidence.`;
    updateSceneNarration(activeCourse.id, activeLesson.id, scene.id, altTake);
    pushToast('Scene narration refreshed', `Synthesized alternate AI take for "${scene.title}".`);
  };

  const handleAssignToTenant = (tenantId: string) => {
    if (!activeCourse) return;
    const tenantUserIds = users.filter((u) => u.tenantId === tenantId).map((u) => u.id);
    assignCourseToUsers(tenantUserIds, activeCourse.id);
  };

  return (
    <div className="space-y-6">
      {/* Studio Top Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2.5">
            <Video className="w-6 h-6 text-emerald-400" />
            AI Video Course Studio
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Generate complete multi-module video courses from a prompt, edit scripts & storyboards,
            and preview interactive lessons.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Course Switcher */}
          <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <select
              value={activeCourse?.id ?? ''}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="bg-transparent text-xs font-medium text-white focus:outline-none max-w-[240px]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id} className="bg-slate-900">
                  {c.title} ({c.status})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={() => setPromptModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            Create Course from Prompt
          </button>
        </div>
      </div>

      {/* Prompt Used Banner */}
      {activeCourse && (
        <div className="px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shrink-0">
              Source Prompt
            </span>
            <span className="text-slate-300 truncate">{activeCourse.promptUsed}</span>
          </div>
          <span className="text-[11px] text-slate-500 shrink-0">
            Created {activeCourse.createdAt}
          </span>
        </div>
      )}

      {/* Main Studio Split Layout */}
      {activeCourse && activeLesson && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <div className="xl:col-span-4">
            <CourseOutlineSidebar
              course={activeCourse}
              activeLessonId={activeLesson.id}
              onSelectLesson={setActiveLessonId}
              onAddModule={(title, desc) => addModuleToCourse(activeCourse.id, title, desc)}
              onAddLesson={(modId, title) => addLessonToModule(activeCourse.id, modId, title)}
              onTogglePublish={() =>
                updateCourse(activeCourse.id, {
                  status: activeCourse.status === 'Published' ? 'Draft' : 'Published',
                })
              }
              tenants={tenants}
              onAssignToTenant={handleAssignToTenant}
            />
          </div>

          <div className="xl:col-span-8">
            <VideoCoursePreviewer
              course={activeCourse}
              lesson={activeLesson}
              onUpdateNarration={(sceneId, text) =>
                updateSceneNarration(activeCourse.id, activeLesson.id, sceneId, text)
              }
              onRegenerateScene={handleRegenerateScene}
            />
          </div>
        </div>
      )}

      {/* Prompt-to-Course Modal */}
      <PromptStudioModal
        open={promptModalOpen}
        onClose={() => setPromptModalOpen(false)}
        tenants={tenants}
        defaultTenantId={activeTenantId}
        onCourseGenerated={handleCourseGenerated}
      />
    </div>
  );
}
