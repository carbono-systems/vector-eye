import {
  CourseModule,
  CoursePromptConfig,
  VideoCourse,
} from '@/types/studio';

function extractTopicTitle(prompt: string): string {
  const cleaned = prompt
    .replace(/^(create|build|generate|make|design)\s+(a|an|the)?\s*/i, '')
    .replace(/\b(video course|course|training|program|modules?|lessons?|based on|about|for|covering)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length < 4) {
    return 'Enterprise Mastery & Operational Excellence';
  }
  const words = cleaned.split(' ').slice(0, 6);
  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function generateMockCourseFromPrompt(config: CoursePromptConfig): VideoCourse {
  const topic = extractTopicTitle(config.prompt);
  const idSuffix = Date.now().toString(36);
  const moduleCount =
    config.depth === 'Quick (3 Modules)'
      ? 3
      : config.depth === 'Comprehensive (6 Modules)'
      ? 6
      : 4;

  const moduleBlueprints = [
    {
      label: 'Foundations & Strategic Context',
      desc: `Core mental models, vocabulary, and business impact of ${topic}.`,
      lessonA: `Why ${topic} Matters Now`,
      lessonB: 'Key Principles & Governance Framework',
    },
    {
      label: 'Core Workflows & Daily Execution',
      desc: `Hands-on operational playbooks and repeatable habits for teams.`,
      lessonA: 'Step-by-Step Operational Playbook',
      lessonB: 'Avoiding Common Pitfalls in Production',
    },
    {
      label: 'Real-World Scenarios & Decision Making',
      desc: `Case studies and edge-case walkthroughs tailored for ${topic}.`,
      lessonA: 'Scenario Walkthrough: High-Stakes Review',
      lessonB: 'Cross-Team Escalation & Handoffs',
    },
    {
      label: 'Measurement, KPIs & Rollout',
      desc: `Tracking adoption, compliance metrics, and continuous improvement.`,
      lessonA: 'Measuring Success & Team Scorecards',
      lessonB: '90-Day Adoption Checklist',
    },
    {
      label: 'Advanced Automation & Tooling',
      desc: `Scaling ${topic} across multi-region branches with automation.`,
      lessonA: 'Integrating Guardrails into Daily Tools',
      lessonB: 'Audit Readiness & Continuous Verification',
    },
    {
      label: 'Capstone Simulation & Certification',
      desc: `Final assessment and executive summary for team certification.`,
      lessonA: 'End-to-End Capstone Briefing',
      lessonB: 'Certification Wrap-Up & Next Steps',
    },
  ];

  const modules: CourseModule[] = moduleBlueprints.slice(0, moduleCount).map((bp, mIdx) => {
    const modId = `mod_${idSuffix}_${mIdx + 1}`;
    const lessons = [bp.lessonA, bp.lessonB].map((lessonTitle, lIdx) => {
      const lesId = `les_${idSuffix}_${mIdx + 1}_${lIdx + 1}`;
      return {
        id: lesId,
        title: lessonTitle,
        durationSec: 150 + lIdx * 30,
        renderStatus: (mIdx === 0 ? 'HD Ready' : lIdx === 0 ? 'HD Ready' : 'Draft') as 'HD Ready' | 'Draft',
        summary: `AI-synthesized video lesson exploring ${lessonTitle.toLowerCase()} with visual storyboards and practical takeaways for ${topic}.`,
        keyTakeaways: [
          `Apply the core ${topic} checklist before finalizing team deliverables.`,
          `Align branch and team leads around standardized quality thresholds.`,
          `Verify outcomes using measurable KPIs inside VectorEye Reports.`,
        ],
        scenes: [
          {
            id: `sc_${lesId}_1`,
            title: 'Opening Hook & Context',
            startSec: 0,
            durationSec: 50,
            layout: 'Title & Presenter' as const,
            headline: lessonTitle,
            bulletPoints: [
              `Context from prompt: "${config.prompt.slice(0, 68)}${config.prompt.length > 68 ? '...' : ''}"`,
              `Visual theme: ${config.visualTheme} • Presenter: ${config.avatarStyle.split('—')[0].trim()}`,
            ],
            visualCue: 'Kinetic title card over subtle grid backdrop with AI presenter PiP.',
            narration: `Welcome to ${lessonTitle}. In this lesson, we break down how ${topic} translates into clear, repeatable actions your entire organization can apply immediately.`,
            accentTag: 'Intro Hook',
          },
          {
            id: `sc_${lesId}_2`,
            title: 'Framework Breakdown',
            startSec: 50,
            durationSec: 55,
            layout: 'Split Slide + Avatar' as const,
            headline: `3 Pillars of ${bp.label}`,
            bulletPoints: [
              'Establish clear ownership across Region, Branch, and Team leads',
              'Standardize review checkpoints with zero manual guesswork',
              'Document edge cases for rapid onboarding of new hires',
            ],
            visualCue: 'Three-column glass card comparison animating sequentially with voiceover.',
            narration: `First, clarity beats complexity. When every team follows the same three checkpoints, errors drop dramatically and new team members ramp twice as fast.`,
            accentTag: 'Framework',
          },
          {
            id: `sc_${lesId}_3`,
            title: 'Actionable Next Step',
            startSec: 105,
            durationSec: 45 + lIdx * 30,
            layout: 'Interactive Scenario' as const,
            headline: 'Put It Into Practice Today',
            bulletPoints: [
              'Run the 5-minute team calibration check after this module',
              'Complete the knowledge check below to log compliance credit',
            ],
            visualCue: 'Checklist completion animation with summary badge.',
            narration: `Before moving to the next lesson, take a moment to test your understanding in the short knowledge check and note one process improvement for your team.`,
            accentTag: 'Takeaway',
          },
        ],
        quiz: [
          {
            id: `qz_${lesId}_1`,
            question: `In "${lessonTitle}", what is the recommended way to sustain consistency across teams?`,
            options: [
              'Rely on ad-hoc verbal updates per branch',
              'Standardize clear checkpoints and shared ownership across the hierarchy',
              'Skip documentation until quarterly audits',
              'Limit training only to executive leadership',
            ],
            correctIndex: 1,
            explanation: 'Standardized checkpoints and clear team-level ownership ensure consistent execution across every region and branch.',
          },
        ],
      };
    });

    return {
      id: modId,
      title: `Module ${mIdx + 1}: ${bp.label}`,
      description: bp.desc,
      lessons,
    };
  });

  return {
    id: `crs_${idSuffix}`,
    title: topic,
    subtitle: `AI-generated ${moduleCount}-module video curriculum tailored from your prompt.`,
    promptUsed: config.prompt,
    category: 'AI Generated Curriculum',
    status: 'Draft',
    avatarStyle: config.avatarStyle,
    voiceTone: config.voiceTone,
    visualTheme: config.visualTheme,
    targetTenantIds: config.targetTenantId === 'ALL' ? ['ten_apex', 'ten_nova'] : [config.targetTenantId],
    createdAt: new Date().toISOString().slice(0, 10),
    modules,
  };
}
