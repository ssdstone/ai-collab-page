import { describe, it, expect } from "vitest";
import { skillIdentify } from "../lib/skill-identify";

describe("Skill-1: skillIdentify", () => {

  // ── 7 种业务类型正确识别 ─────────────────────────────────
  const typeCases: [string, string][] = [
    ["专注企业并购的律师事务所，提供诉讼仲裁服务", "legal"],
    ["专注 AI 和云计算的科技公司，提供 SaaS 软件", "tech"],
    ["医疗健康生命科学解决方案企业", "medical"],
    ["股权投资与资产管理基金公司", "finance"],
    ["在线教育培训学院，提供职业课程", "edu"],
    ["汽车制造工程公司，专注机械装备", "industry"],
    ["广告创意设计传媒公司，专注品牌营销", "creative"],
  ];

  typeCases.forEach(([desc, expected]) => {
    it(`"${desc.slice(0, 12)}…" → ${expected}`, () => {
      const r = skillIdentify({ description: desc });
      expect(r.type).toBe(expected);
      expect(r.isFallback).toBe(false);
    });
  });

  // ── 置信度 ───────────────────────────────────────────────
  it("单一行业匹配 → confidence ≥ 0.6", () => {
    const r = skillIdentify({ description: "律师事务所专注诉讼合规法务" });
    expect(r.confidence).toBeGreaterThanOrEqual(0.6);
  });

  it("confidence 值在 0–1 范围内", () => {
    const r = skillIdentify({ description: "科技公司" });
    expect(r.confidence).toBeGreaterThanOrEqual(0);
    expect(r.confidence).toBeLessThanOrEqual(1);
  });

  it("confidence 保留两位小数", () => {
    const r = skillIdentify({ description: "律师事务所提供法律服务" });
    const decimals = (r.confidence.toString().split(".")[1] ?? "").length;
    expect(decimals).toBeLessThanOrEqual(2);
  });

  // ── 兜底逻辑 ─────────────────────────────────────────────
  it("空字符串 → default 兜底，confidence 0", () => {
    const r = skillIdentify({ description: "" });
    expect(r.type).toBe("default");
    expect(r.isFallback).toBe(true);
    expect(r.confidence).toBe(0);
    expect(r.candidates).toHaveLength(0);
    expect(r.matched).toHaveLength(0);
  });

  it("纯空格 → default 兜底", () => {
    const r = skillIdentify({ description: "      " });
    expect(r.isFallback).toBe(true);
  });

  it("无任何关键词匹配 → isFallback true", () => {
    const r = skillIdentify({ description: "一家普通的贸易进出口公司" });
    expect(r.isFallback).toBe(true);
  });

  it("自定义 fallback 类型生效", () => {
    const r = skillIdentify({ description: "普通公司", fallback: "tech" });
    expect(r.type).toBe("tech");
    expect(r.isFallback).toBe(true);
  });

  // ── 候选列表 ─────────────────────────────────────────────
  it("跨行业描述 → candidates 包含多个类型", () => {
    const r = skillIdentify({
      description:   "提供法律合规服务的科技公司，专注合规 AI",
      maxCandidates: 3,
    });
    expect(r.candidates.length).toBeGreaterThan(1);
  });

  it("candidates 按 confidence 降序排列", () => {
    const r = skillIdentify({
      description:   "律师事务所和科技公司合作提供法律 AI 服务",
      maxCandidates: 3,
    });
    for (let i = 1; i < r.candidates.length; i++) {
      expect(r.candidates[i - 1].confidence).toBeGreaterThanOrEqual(
        r.candidates[i].confidence,
      );
    }
  });

  it("maxCandidates 控制返回数量上限", () => {
    const r = skillIdentify({
      description:   "法律金融科技医疗教育综合企业",
      maxCandidates: 2,
    });
    expect(r.candidates.length).toBeLessThanOrEqual(2);
  });

  it("candidates 每项都有 type 和 confidence", () => {
    const r = skillIdentify({ description: "医疗健康科技公司" });
    r.candidates.forEach((c) => {
      expect(c).toHaveProperty("type");
      expect(c).toHaveProperty("confidence");
      expect(typeof c.confidence).toBe("number");
    });
  });

  // ── matched 关键词 ────────────────────────────────────────
  it("matched 包含实际命中的关键词", () => {
    const r = skillIdentify({ description: "律师事务所专注诉讼" });
    expect(r.matched.length).toBeGreaterThan(0);
    expect(r.matched.some((k) => ["律师", "事务所", "诉讼"].includes(k))).toBe(true);
  });

  it("无匹配时 matched 为空数组", () => {
    const r = skillIdentify({ description: "贸易进出口" });
    expect(r.matched).toHaveLength(0);
  });
});
