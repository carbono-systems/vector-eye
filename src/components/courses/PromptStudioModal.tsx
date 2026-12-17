'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Wand2,
  CheckCircle2,
  Loader2,
  UserCheck,
  Mic,
  Palette,
  Layers,
  Building2,
} from 'lucide-react';
import { CoursePromptConfig, Tenant, VideoCourse } from '@/types/studio';
import { generateMockCourseFromPrompt } from '@/data/courseGenerator';
import { Modal } from '@/components/ui/Modal';

const PROMPT_PRESETS = [
  {
    label: 'Cybersecurity & AI Safety',
    prompt:
      'Create a 4-module cybersecurity training course covering spear-phishing defense, FIDO2 passkeys, and safe enterprise AI prompting for global teams.',
  },
  {
    label: 'Enterprise Sales Playbook',
    prompt:
      'Build a comprehensive B2B sales onboarding video course covering executive discovery calls, ROI quantification, and CFO procurement objection handling.',
  },
  {
    label: 'Leadership & Coaching',
    prompt:
      'Design a 3-module manager enablement course on high-trust 1:1 coaching, constructive feedback frameworks, and hybrid team alignment.',
  },
  {
    label: 'GDPR & Data Privacy',
    prompt:
      'Generate a compliance video course on GDPR data classification, cross-border data transfers, and incident notification timelines.',
  },
];

const GENERATION_STEPS = [
  'Analyzing prompt & structuring curriculum modules',
  'Writing scene-by-scene narration scripts & learning objectives',
  'Composing visual storyboards, slide layouts & knowledge checks',
  'Synthesizing AI presenter & HD video preview timeline',
];

interface PromptStudioModalProps {
  open: boolean;
  onClose: () => void;
  tenants: Tenant[];
  defaultTenantId: string;
  onCourseGenerated: (course: VideoCourse) => void;
}

export function PromptStudioModal({
  open,
  onClose,
  tenants,
  defaultTenantId,
  onCourseGenerated,
}: PromptStudioModalProps) {
  const [prompt, setPrompt] = useState(PROMPT_PRESETS[0].prompt);
  const [depth, setDepth] = useState<CoursePromptConfig['depth']>('Standard (4 Modules)');
  const [avatarStyle, setAvatarStyle] = useState('Alex — Executive Tech Presenter');
  const [voiceTone, setVoiceTone] = useState('Authoritative & Clear');
  const [visualTheme, setVisualTheme] = useState<CoursePromptConfig['visualTheme']>('Dark Tech');
  const [targetTenantId, setTargetTenantId] = useState(defaultTenantId || 'ALL');

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeStepIdx, setActiveStepIdx] = useState(0);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    setActiveStepIdx(0);

    const stepTimers = [550, 1150, 1750, 2350];
    stepTimers.forEach((ms, idx) => {
      setTimeout(() => {
        if (idx < GENERATION_STEPS.length - 1) {
          setActiveStepIdx(idx + 1);
        } else {
          const course = generateMockCourseFromPrompt({
            prompt: prompt.trim(),
            depth,
            avatarStyle,
            voiceTone,
            visualTheme,
            targetTenantId,
          });
          setIsGenerating(false);
          onCourseGenerated(course);
          onClose();
        }
      }, ms);
    });
  };

  return (
    <Modal
      open={open}
      onClose={() => !isGenerating && onClose()}
      title="AI Prompt-to-Video Course Studio"
      subtitle="Describe the course you want to build—AI generates the entire curriculum, scripts, storyboards, and video preview."
      maxWidthClass="max-w-2xl"
    >
      {isGenerating ? (
        <div className="py-6 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Sparkles className="w-7 h-7 text-white animate-pulse" />
            </div>
            <h3 className="text-base font-semibold text-white">
              Synthesizing Full Video Course...
            </h3>
            <p className="text-xs text-slate-400 max-w-md">
              Generating modules, narration scripts, visual scenes, and interactive quizzes from
              your prompt.
            </p>
          </div>

          <div className="space-y-2.5 max-w-md mx-auto">
            {GENERATION_STEPS.map((label, idx) => {
              const done = idx < activeStepIdx;
              const current = idx === activeStepIdx;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-xs transition-all ${
                    done
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                      : current
                      ? 'bg-indigo-500/15 border-indigo-500/40 text-white'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : current ? (
                    <Loader2 className="w-4 h-4 text-indigo-400 animate-spin shrink-0" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-700 shrink-0" />
                  )}
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <form onSubmit={handleGenerate} className="space-y-5">
          {/* Prompt Starter Chips */}
          <div className="space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Starter Prompts
            </span>
            <div className="flex flex-wrap gap-2">
              {PROMPT_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setPrompt(preset.prompt)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700/80 hover:border-indigo-500/50 text-[11px] text-slate-300 transition-colors"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Textarea */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Course Prompt
            </label>
            <textarea
              required
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the topic, target audience, number of modules, key policies or workflows, and desired tone..."
              className="w-full bg-slate-900/90 border border-slate-700 rounded-xl p-3.5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 leading-relaxed"
            />
          </div>

          {/* Studio Configuration Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                Course Depth
              </label>
              <select
                value={depth}
                onChange={(e) => setDepth(e.target.value as CoursePromptConfig['depth'])}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Quick (3 Modules)">Quick (3 Modules)</option>
                <option value="Standard (4 Modules)">Standard (4 Modules)</option>
                <option value="Comprehensive (6 Modules)">Comprehensive (6 Modules)</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                AI Video Presenter
              </label>
              <select
                value={avatarStyle}
                onChange={(e) => setAvatarStyle(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option>Alex — Executive Tech Presenter</option>
                <option>Sophia — Strategic Advisor</option>
                <option>Dr. Marcus — Clinical Lead</option>
                <option>Maya — Product Educator</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                <Mic className="w-3.5 h-3.5 text-emerald-400" />
                Voiceover Tone
              </label>
              <select
                value={voiceTone}
                onChange={(e) => setVoiceTone(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option>Authoritative & Clear</option>
                <option>Energetic & Consultative</option>
                <option>Calm & Measured</option>
                <option>Conversational Studio</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                Visual Theme
              </label>
              <select
                value={visualTheme}
                onChange={(e) =>
                  setVisualTheme(e.target.value as CoursePromptConfig['visualTheme'])
                }
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="Dark Tech">Dark Tech</option>
                <option value="Corporate Clean">Corporate Clean</option>
                <option value="Motion Infographic">Motion Infographic</option>
              </select>
            </div>
          </div>

          <div>
            <label className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              Target Tenant Workspace
            </label>
            <select
              value={targetTenantId}
              onChange={(e) => setTargetTenantId(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            >
              <option value="ALL">All Enterprise Tenants</option>
              {tenants.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25"
            >
              <Wand2 className="w-4 h-4" />
              Generate Full Video Course
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
