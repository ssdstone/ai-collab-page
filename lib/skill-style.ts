// ============================================================
// lib/skill-style.ts
// Skill-2 实现：风格主题选取
// 规范见 skills/skill-style/SKILL.md
// ============================================================

import type { BusinessType, StyleInput, StyleOutput } from "./skill-types";

type ThemeBase = Omit<StyleOutput, "ambiguous" | "options">;

const THEMES: Record<BusinessType, ThemeBase> = {
  legal: {
    themeName: "legal", displayName: "商务正式风", cssFile: "theme-legal.css",
    fontDisplay: "Noto Serif SC", fontBody: "Noto Sans SC", mood: "权威、严谨、信赖",
    cssVars: {
      "--primary": "#1a2744", "--accent": "#c9a84c", "--bg": "#f9f7f4",
      "--text": "#1a1a1a", "--card-bg": "#ffffff", "--border": "#d4c5a9",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.55)",
    },
  },
  tech: {
    themeName: "tech", displayName: "科技极客风", cssFile: "theme-tech.css",
    fontDisplay: "JetBrains Mono", fontBody: "Inter", mood: "前沿、创新、极客",
    cssVars: {
      "--primary": "#0a0e1a", "--accent": "#00d4ff", "--bg": "#0d1117",
      "--text": "#e6edf3", "--card-bg": "#161b22", "--border": "#30363d",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.45)",
    },
  },
  medical: {
    themeName: "medical", displayName: "医疗清洁风", cssFile: "theme-medical.css",
    fontDisplay: "Noto Sans SC", fontBody: "Noto Sans SC", mood: "安心、清洁、信赖",
    cssVars: {
      "--primary": "#0c4a6e", "--accent": "#0ea5e9", "--bg": "#f0fffe",
      "--text": "#0f172a", "--card-bg": "#ffffff", "--border": "#bae6fd",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.6)",
    },
  },
  finance: {
    themeName: "finance", displayName: "金融稳健风", cssFile: "theme-finance.css",
    fontDisplay: "EB Garamond", fontBody: "Noto Sans SC", mood: "稳重、专业、权威",
    cssVars: {
      "--primary": "#0f3324", "--accent": "#d4a843", "--bg": "#f8f6f0",
      "--text": "#1c1c1c", "--card-bg": "#ffffff", "--border": "#c8b560",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.5)",
    },
  },
  edu: {
    themeName: "edu", displayName: "教育活力风", cssFile: "theme-edu.css",
    fontDisplay: "Nunito", fontBody: "Noto Sans SC", mood: "积极、开朗、亲和",
    cssVars: {
      "--primary": "#7c3aed", "--accent": "#ea580c", "--bg": "#fffbf5",
      "--text": "#1c1917", "--card-bg": "#ffffff", "--border": "#fed7aa",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.6)",
    },
  },
  industry: {
    themeName: "industry", displayName: "工业极简风", cssFile: "theme-industry.css",
    fontDisplay: "IBM Plex Mono", fontBody: "IBM Plex Sans", mood: "硬朗、精准、可靠",
    cssVars: {
      "--primary": "#1c2532", "--accent": "#ef4444", "--bg": "#f1f5f9",
      "--text": "#0f172a", "--card-bg": "#ffffff", "--border": "#cbd5e1",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.5)",
    },
  },
  creative: {
    themeName: "creative", displayName: "创意张扬风", cssFile: "theme-creative.css",
    fontDisplay: "Syne", fontBody: "DM Sans", mood: "大胆、前卫、活力",
    cssVars: {
      "--primary": "#18181b", "--accent": "#db2777", "--bg": "#fafafa",
      "--text": "#18181b", "--card-bg": "#ffffff", "--border": "#f9a8d4",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.55)",
    },
  },
  default: {
    themeName: "default", displayName: "通用商务风", cssFile: "theme-default.css",
    fontDisplay: "Noto Sans SC", fontBody: "Noto Sans SC", mood: "专业、稳重、大方",
    cssVars: {
      "--primary": "#1e3a5f", "--accent": "#2563eb", "--bg": "#f8fafc",
      "--text": "#0f172a", "--card-bg": "#ffffff", "--border": "#e2e8f0",
      "--hero-text": "#ffffff", "--muted": "rgba(255,255,255,0.55)",
    },
  },
};

const HIGH = 0.6;
const LOW  = 0.4;

export function skillStyle(input: StyleInput): StyleOutput {
  const { businessType, confidence, candidates = [] } = input;
  const theme = THEMES[businessType] ?? THEMES.default;

  if (confidence >= HIGH) {
    return { ...theme, ambiguous: false };
  }

  if (confidence >= LOW) {
    const options = candidates.map((c) => ({
      ...(THEMES[c.type] ?? THEMES.default),
      ambiguous: false as const,
    }));
    return { ...theme, ambiguous: true, options };
  }

  return { ...THEMES.default, ambiguous: false };
}

export function getThemeByName(name: string): StyleOutput {
  const theme = THEMES[name as BusinessType] ?? THEMES.default;
  return { ...theme, ambiguous: false };
}

export function getAllThemes(): StyleOutput[] {
  return (Object.keys(THEMES) as BusinessType[]).map((key) => ({
    ...THEMES[key],
    ambiguous: false,
  }));
}
