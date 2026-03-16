import { describe, it, expect } from "vitest";
import { skillStyle, getThemeByName, getAllThemes } from "../lib/skill-style";
import type { BusinessType } from "../lib/skill-types";

const ALL_TYPES: BusinessType[] = [
  "legal", "tech", "medical", "finance",
  "edu", "industry", "creative", "default",
];

const REQUIRED_CSS_VARS = [
  "--primary", "--accent", "--bg", "--text",
  "--card-bg", "--border", "--hero-text", "--muted",
];

describe("Skill-2: skillStyle", () => {

  // ── 高置信度路径（≥ 0.6） ────────────────────────────────
  it("confidence 0.9 → 直接返回对应主题，ambiguous false", () => {
    const r = skillStyle({ businessType: "legal", confidence: 0.9 });
    expect(r.themeName).toBe("legal");
    expect(r.displayName).toBe("商务正式风");
    expect(r.ambiguous).toBe(false);
    expect(r.options).toBeUndefined();
  });

  it("confidence 恰好等于 0.6 → 高置信度路径", () => {
    const r = skillStyle({ businessType: "tech", confidence: 0.6 });
    expect(r.themeName).toBe("tech");
    expect(r.ambiguous).toBe(false);
  });

  // ── 中置信度路径（0.4–0.6） ──────────────────────────────
  it("confidence 0.5 → ambiguous true，有 options", () => {
    const r = skillStyle({
      businessType: "tech",
      confidence:   0.5,
      candidates: [
        { type: "tech",  confidence: 0.5 },
        { type: "legal", confidence: 0.3 },
      ],
    });
    expect(r.ambiguous).toBe(true);
    expect(Array.isArray(r.options)).toBe(true);
    expect(r.options!.length).toBeGreaterThan(0);
  });

  it("中置信度时 options 每项 ambiguous 均为 false", () => {
    const r = skillStyle({
      businessType: "finance",
      confidence:   0.45,
      candidates: [
        { type: "finance", confidence: 0.45 },
        { type: "legal",   confidence: 0.35 },
      ],
    });
    r.options?.forEach((opt) => expect(opt.ambiguous).toBe(false));
  });

  it("中置信度无 candidates → options 为空数组", () => {
    const r = skillStyle({ businessType: "edu", confidence: 0.5 });
    expect(r.ambiguous).toBe(true);
    expect(r.options).toEqual([]);
  });

  // ── 低置信度路径（< 0.4） ────────────────────────────────
  it("confidence 0.2 → 返回 default 主题，ambiguous false", () => {
    const r = skillStyle({ businessType: "creative", confidence: 0.2 });
    expect(r.themeName).toBe("default");
    expect(r.ambiguous).toBe(false);
    expect(r.options).toBeUndefined();
  });

  it("confidence 0 → default 主题", () => {
    const r = skillStyle({ businessType: "industry", confidence: 0 });
    expect(r.themeName).toBe("default");
  });

  // ── cssVars 完整性 ────────────────────────────────────────
  it("所有主题 cssVars 包含全部必要变量", () => {
    ALL_TYPES.forEach((type) => {
      const r = skillStyle({ businessType: type, confidence: 1 });
      REQUIRED_CSS_VARS.forEach((v) => {
        expect(
          r.cssVars[v],
          `主题 "${type}" 缺少 cssVar "${v}"`,
        ).toBeDefined();
        expect(
          r.cssVars[v].length,
          `主题 "${type}" 的 "${v}" 不能为空`,
        ).toBeGreaterThan(0);
      });
    });
  });

  it("cssVars 颜色值格式正确（# 或 rgba/rgb/hsl 开头）", () => {
    ALL_TYPES.forEach((type) => {
      const r = skillStyle({ businessType: type, confidence: 1 });
      ["--primary", "--accent", "--bg", "--text", "--card-bg", "--border"].forEach((v) => {
        expect(r.cssVars[v]).toMatch(/^(#|rgba?|hsl)/);
      });
    });
  });

  // ── 主题字段完整性 ────────────────────────────────────────
  it("所有主题都有完整字段", () => {
    ALL_TYPES.forEach((type) => {
      const r = skillStyle({ businessType: type, confidence: 1 });
      expect(r.themeName,   `${type}.themeName`).toBeTruthy();
      expect(r.displayName, `${type}.displayName`).toBeTruthy();
      expect(r.cssFile,     `${type}.cssFile`).toMatch(/\.css$/);
      expect(r.fontDisplay, `${type}.fontDisplay`).toBeTruthy();
      expect(r.fontBody,    `${type}.fontBody`).toBeTruthy();
      expect(r.mood,        `${type}.mood`).toBeTruthy();
    });
  });

  it("各主题 displayName 各不相同", () => {
    const names = ALL_TYPES.map(
      (type) => skillStyle({ businessType: type, confidence: 1 }).displayName,
    );
    const unique = new Set(names);
    expect(unique.size).toBe(ALL_TYPES.length);
  });

  // ── getThemeByName ────────────────────────────────────────
  it("getThemeByName 正确返回所有主题", () => {
    const expected: Record<string, string> = {
      legal:    "商务正式风",
      tech:     "科技极客风",
      medical:  "医疗清洁风",
      finance:  "金融稳健风",
      edu:      "教育活力风",
      industry: "工业极简风",
      creative: "创意张扬风",
      default:  "通用商务风",
    };
    Object.entries(expected).forEach(([name, displayName]) => {
      expect(getThemeByName(name).displayName).toBe(displayName);
    });
  });

  it("getThemeByName 未知名称 → default 主题", () => {
    expect(getThemeByName("nonexistent").themeName).toBe("default");
    expect(getThemeByName("").themeName).toBe("default");
  });

  it("getThemeByName 返回的 ambiguous 始终为 false", () => {
    ALL_TYPES.forEach((name) => {
      expect(getThemeByName(name).ambiguous).toBe(false);
    });
  });

  // ── getAllThemes ──────────────────────────────────────────
  it("getAllThemes 返回 8 种主题", () => {
    expect(getAllThemes()).toHaveLength(8);
  });

  it("getAllThemes 每项 ambiguous 为 false", () => {
    getAllThemes().forEach((t) => expect(t.ambiguous).toBe(false));
  });

  it("getAllThemes 包含所有类型", () => {
    const names = getAllThemes().map((t) => t.themeName);
    ALL_TYPES.forEach((type) => expect(names).toContain(type));
  });
});
