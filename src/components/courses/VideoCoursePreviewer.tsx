'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Captions,
  Volume2,
  Maximize2,
  Minimize2,
  Film,
  FileText,
  Presentation,
  HelpCircle,
  Wand2,
  CheckCircle2,
  XCircle,
  Sparkles,
} from 'lucide-react';
import { VideoCourse, CourseLesson, StoryboardScene } from '@/types/studio';

interface VideoCoursePreviewerProps {
  course: VideoCourse;
  lesson: CourseLesson;
  onUpdateNarration: (sceneId: string, narration: string) => void;
  onRegenerateScene: (scene: StoryboardScene) => void;
}

type InspectorTab = 'storyboard' | 'script' | 'slides' | 'quiz';

function formatTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function VideoCoursePreviewer({
  course,
  lesson,
  onUpdateNarration,
  onRegenerateScene,
}: VideoCoursePreviewerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSec, setCurrentSec] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [showCaptions, setShowCaptions] = useState(true);
  const [expandedPlayer, setExpandedPlayer] = useState(false);
  const [activeTab, setActiveTab] = useState<InspectorTab>('storyboard');
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});

  // Reset timeline when switching lessons
  useEffect(() => {
    setIsPlaying(false);
    setCurrentSec(0);
    setQuizAnswers({});
  }, [lesson.id]);

  // Simulated playback tick
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setCurrentSec((prev) => {
        const next = prev + playbackSpeed;
        if (next >= lesson.durationSec) {
          setIsPlaying(false);
          return lesson.durationSec;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, lesson.durationSec]);

  const activeScene: StoryboardScene = useMemo(() => {
    const scenes = lesson.scenes;
    if (!scenes.length) {
      return {
        id: 'fallback',
        title: lesson.title,
        startSec: 0,
        durationSec: lesson.durationSec,
        layout: 'Title & Presenter',
        headline: lesson.title,
        bulletPoints: lesson.keyTakeaways,
        visualCue: 'Studio slide deck.',
        narration: lesson.summary,
        accentTag: 'Lesson',
      };
    }
    for (let i = scenes.length - 1; i >= 0; i--) {
      if (currentSec >= scenes[i].startSec) return scenes[i];
    }
    return scenes[0];
  }, [lesson, currentSec]);

  const activeSceneIdx = lesson.scenes.findIndex((s) => s.id === activeScene.id);

  const jumpToScene = (scene: StoryboardScene) => {
    setCurrentSec(scene.startSec);
  };

  const progressPct = lesson.durationSec
    ? Math.min(100, (currentSec / lesson.durationSec) * 100)
    : 0;

  return (
    <div className="space-y-6">
      {/* Simulated 16:9 HD Video Player */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-700/70 shadow-2xl">
        {/* Stage */}
        <div
          className={`relative studio-grid-bg flex flex-col justify-between p-5 sm:p-8 transition-all ${
            expandedPlayer ? 'min-h-[440px]' : 'aspect-video max-h-[440px] w-full'
          }`}
        >
          {/* Top Video Overlay */}
          <div className="flex items-center justify-between gap-2 z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/75 border border-slate-700/80 text-[11px] font-medium text-indigo-300 backdrop-blur">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{activeScene.accentTag}</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300">{activeScene.layout}</span>
            </div>

            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-950/75 border border-slate-800 text-[10px] font-mono text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              1080p AI Render • {course.visualTheme}
            </div>
          </div>

          {/* Center Dynamic Slide Canvas + Presenter PiP */}
          <div className="my-auto grid grid-cols-1 md:grid-cols-12 gap-5 items-center z-10 py-3">
            <div className="md:col-span-8 space-y-3">
              <h3 className="text-lg sm:text-2xl font-bold text-white leading-tight tracking-tight">
                {activeScene.headline}
              </h3>
              <ul className="space-y-2">
                {activeScene.bulletPoints.map((bp, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 bg-slate-900/65 border border-slate-800/80 rounded-xl px-3.5 py-2 backdrop-blur-sm"
                  >
                    <span className="w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </span>
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* AI Presenter Picture-in-Picture Card */}
            <div className="md:col-span-4 flex justify-end">
              <div className="w-full max-w-[210px] rounded-2xl bg-gradient-to-b from-slate-800/90 to-slate-950/95 border border-indigo-500/35 p-3.5 shadow-xl space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                    AI Presenter
                  </span>
                  <span className="flex items-end gap-0.5 h-3">
                    {[1, 2, 3, 4].map((bar) => (
                      <span
                        key={bar}
                        className={`w-0.5 rounded-full bg-cyan-400 transition-all ${
                          isPlaying ? 'animate-pulse h-3' : 'h-1.5 opacity-50'
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <div className="h-24 rounded-xl bg-gradient-to-tr from-indigo-600/30 via-slate-800 to-cyan-500/25 border border-slate-700/70 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-500 to-cyan-400 flex items-center justify-center text-sm font-bold text-white shadow-lg">
                    {course.avatarStyle.slice(0, 2).toUpperCase()}
                  </div>
                </div>

                <div className="text-[11px] font-medium text-white truncate">
                  {course.avatarStyle}
                </div>
                <div className="text-[10px] text-slate-400 truncate">{course.voiceTone}</div>
              </div>
            </div>
          </div>

          {/* Live Captions Overlay */}
          {showCaptions && (
            <div className="z-10 mx-auto max-w-2xl text-center">
              <div className="inline-block px-4 py-2 rounded-xl bg-black/75 border border-slate-800 text-xs text-slate-100 leading-relaxed backdrop-blur-md">
                {activeScene.narration}
              </div>
            </div>
          )}
        </div>

        {/* Scrubber & Playback Controls */}
        <div className="bg-slate-950/90 border-t border-slate-800 px-4 py-3 space-y-2.5">
          {/* Timeline Scrubber with Scene Ticks */}
          <div className="relative flex items-center">
            <input
              type="range"
              min={0}
              max={lesson.durationSec}
              value={currentSec}
              onChange={(e) => setCurrentSec(Number(e.target.value))}
              className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
              aria-label="Video timeline scrubber"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const prev = lesson.scenes[Math.max(0, activeSceneIdx - 1)];
                  if (prev) jumpToScene(prev);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Previous Scene"
              >
                <SkipBack className="w-4 h-4" />
              </button>

              <button
                onClick={() => setIsPlaying((p) => !p)}
                className="w-9 h-9 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/30 transition-colors"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              </button>

              <button
                onClick={() => {
                  const next =
                    lesson.scenes[Math.min(lesson.scenes.length - 1, activeSceneIdx + 1)];
                  if (next) jumpToScene(next);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Next Scene"
              >
                <SkipForward className="w-4 h-4" />
              </button>

              <span className="font-mono text-slate-300 ml-1">
                {formatTime(currentSec)} / {formatTime(lesson.durationSec)}
              </span>

              <span className="hidden sm:inline text-[11px] text-slate-500 ml-2">
                Scene {Math.max(1, activeSceneIdx + 1)} of {Math.max(1, lesson.scenes.length)} (
                {Math.round(progressPct)}%)
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setPlaybackSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))
                }
                className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300 hover:text-white"
              >
                {playbackSpeed}x
              </button>

              <button
                onClick={() => setShowCaptions((c) => !c)}
                className={`p-1.5 rounded-lg border text-xs transition-colors ${
                  showCaptions
                    ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-300'
                    : 'border-slate-800 text-slate-400 hover:text-white'
                }`}
                title="Toggle Captions"
              >
                <Captions className="w-4 h-4" />
              </button>

              <span className="p-1.5 text-slate-400 hidden sm:inline-flex">
                <Volume2 className="w-4 h-4" />
              </span>

              <button
                onClick={() => setExpandedPlayer((e) => !e)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Toggle Player Size"
              >
                {expandedPlayer ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lesson Inspector Tabs */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        <div className="flex border-b border-slate-800 px-4 gap-6 overflow-x-auto">
          {[
            { id: 'storyboard', label: 'Storyboard Scenes', icon: Film },
            { id: 'script', label: 'Narration Script', icon: FileText },
            { id: 'slides', label: 'Slides & Takeaways', icon: Presentation },
            { id: 'quiz', label: `Knowledge Check (${lesson.quiz.length})`, icon: HelpCircle },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as InspectorTab)}
                className={`py-3.5 text-xs font-semibold flex items-center gap-2 border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-indigo-500 text-indigo-300'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {/* TAB 1: Storyboard Scenes */}
          {activeTab === 'storyboard' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lesson.scenes.map((sc, idx) => {
                const isCurrent = sc.id === activeScene.id;
                return (
                  <div
                    key={sc.id}
                    onClick={() => jumpToScene(sc)}
                    className={`rounded-xl p-4 border cursor-pointer transition-all space-y-2.5 ${
                      isCurrent
                        ? 'bg-indigo-500/15 border-indigo-500/50'
                        : 'bg-slate-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-cyan-300">
                        Scene {idx + 1} • {formatTime(sc.startSec)}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px]">
                        {sc.layout}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-white">{sc.title}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{sc.visualCue}</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB 2: Narration Script */}
          {activeTab === 'script' && (
            <div className="space-y-4">
              {lesson.scenes.map((sc, idx) => (
                <div
                  key={sc.id}
                  className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-xs font-semibold text-white">
                      Scene {idx + 1}: {sc.title}{' '}
                      <span className="text-slate-500 font-mono font-normal ml-1">
                        ({formatTime(sc.startSec)})
                      </span>
                    </div>
                    <button
                      onClick={() => onRegenerateScene(sc)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-500/15 hover:bg-indigo-500/25 border border-indigo-500/30 text-[11px] font-medium text-indigo-300 transition-colors"
                    >
                      <Wand2 className="w-3 h-3" />
                      Regenerate AI Take
                    </button>
                  </div>
                  <textarea
                    rows={3}
                    value={sc.narration}
                    onChange={(e) => onUpdateNarration(sc.id, e.target.value)}
                    className="w-full bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                  <div className="text-[10px] text-slate-500 flex justify-between">
                    <span>Voice: {course.voiceTone}</span>
                    <span>{sc.narration.split(/\s+/).filter(Boolean).length} words</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB 3: Slides & Takeaways */}
          {activeTab === 'slides' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1.5">
                <div className="text-xs font-semibold text-white">Lesson Summary</div>
                <p className="text-xs text-slate-300 leading-relaxed">{lesson.summary}</p>
              </div>
              <div className="space-y-2">
                <div className="text-xs font-semibold text-slate-300">Key Takeaways</div>
                {lesson.keyTakeaways.map((kt, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{kt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: Quiz Preview */}
          {activeTab === 'quiz' && (
            <div className="space-y-4">
              {lesson.quiz.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500">
                  No knowledge check attached to this draft lesson yet.
                </div>
              ) : (
                lesson.quiz.map((q) => {
                  const chosen = quizAnswers[q.id];
                  const answered = chosen !== undefined;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 space-y-3"
                    >
                      <div className="text-xs font-semibold text-white">{q.question}</div>
                      <div className="space-y-2">
                        {q.options.map((opt, idx) => {
                          const isSelected = chosen === idx;
                          const isCorrect = idx === q.correctIndex;
                          return (
                            <button
                              key={idx}
                              onClick={() =>
                                setQuizAnswers((prev) => ({ ...prev, [q.id]: idx }))
                              }
                              className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs flex items-center justify-between transition-all ${
                                !answered
                                  ? 'bg-slate-950/70 border-slate-800 hover:border-indigo-500/40 text-slate-200'
                                  : isCorrect
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                                  : isSelected
                                  ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                                  : 'bg-slate-950/50 border-slate-800 text-slate-400'
                              }`}
                            >
                              <span>{opt}</span>
                              {answered && isCorrect && (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              )}
                              {answered && isSelected && !isCorrect && (
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {answered && (
                        <div className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300">
                          <strong className="text-cyan-300">Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
