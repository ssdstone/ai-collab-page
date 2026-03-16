// ============================================================
// lib/skill-types.ts
// 所有 Skill 输入输出的标准类型契约
// 对应 SKILL.md 中定义的 Schema
// ============================================================

export type BusinessType =
  | "legal"
  | "tech"
  | "medical"
  | "finance"
  | "edu"
  | "industry"
  | "creative"
  | "default";

// ── Skill-1 ──────────────────────────────────────────────────
export interface IdentifyInput {
  description:    string;
  maxCandidates?: number;
  fallback?:      string;
}

export interface IdentifyOutput {
  type:       BusinessType;
  confidence: number;
  candidates: { type: BusinessType; confidence: number }[];
  matched:    string[];
  isFallback: boolean;
}

// ── Skill-2 ──────────────────────────────────────────────────
export interface StyleInput {
  businessType: BusinessType;
  confidence:   number;
  candidates?:  { type: BusinessType; confidence: number }[];
}

export interface StyleOutput {
  themeName:   string;
  displayName: string;
  cssFile:     string;
  fontDisplay: string;
  fontBody:    string;
  mood:        string;
  cssVars:     Record<string, string>;
  ambiguous:   boolean;
  options?:    StyleOutput[];
}

// ── API 契约 ──────────────────────────────────────────────────
export interface GenerateRequest {
  partyAName: string;
  partyAAI:   string;
  partyBName: string;
  partyBBiz:  string;
  theme?:     string;
}

export interface GenerateResponse {
  sections: {
    partyA: string;
    partyB: string;
    collab: string;
  };
  meta: {
    model:      string;
    durationMs: number;
    promptVer:  string;
  };
}
