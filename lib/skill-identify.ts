// ============================================================
// lib/skill-identify.ts
// Skill-1 实现：业务类型识别
// 规范见 skills/skill-identify/SKILL.md
// ============================================================

import type { BusinessType, IdentifyInput, IdentifyOutput } from "./skill-types";

const RULES: { type: BusinessType; keywords: string[]; weight: number }[] = [
  {
    type: "legal", weight: 1,
    keywords: [
      "律所","律师","法务","事务所","法律","诉讼",
      "仲裁","合规","知识产权","法院","检察","司法",
      "法学","法规","合同","维权","辩护",
    ],
  },
  {
    type: "tech", weight: 1,
    keywords: [
      "科技","互联网","ai","人工智能","软件","云计算",
      "大数据","算法","saas","paas","iaas","数字化",
      "区块链","物联网","芯片","半导体","技术","开发",
      "编程","平台","系统","数字","智能化",
    ],
  },
  {
    type: "medical", weight: 1,
    keywords: [
      "医疗","健康","生命科学","制药","药","医院",
      "诊所","医学","临床","生物","基因","医药",
      "护理","康复","卫生","医疗器械","体检","诊断",
    ],
  },
  {
    type: "finance", weight: 1,
    keywords: [
      "金融","银行","投资","基金","证券","保险",
      "资产管理","财富","股权","信托","期货","理财",
      "贷款","融资","风投","私募","上市","会计","审计",
    ],
  },
  {
    type: "edu", weight: 1,
    keywords: [
      "教育","学校","培训","学院","大学","课程",
      "在线教育","edtech","考试","职业培训","学习",
      "教学","研究","学生","老师","讲师","知识",
    ],
  },
  {
    type: "industry", weight: 1,
    keywords: [
      "制造","工业","工程","机械","汽车","航空",
      "化工","冶金","能源","电力","建筑","工厂",
      "生产","装备","材料","钢铁","矿业","施工",
    ],
  },
  {
    type: "creative", weight: 1,
    keywords: [
      "媒体","创意","广告","设计","传媒","影视",
      "品牌","公关","内容","营销","策划","文化",
      "娱乐","游戏","动漫","出版","音乐","艺术",
    ],
  },
];

export function skillIdentify(input: IdentifyInput): IdentifyOutput {
  const text = input.description.toLowerCase();
  const fb   = (input.fallback ?? "default") as BusinessType;
  const max  = input.maxCandidates ?? 3;

  if (!text.trim()) {
    return { type: fb, confidence: 0, candidates: [], matched: [], isFallback: true };
  }

  const scores = RULES
    .map((rule) => {
      const hits  = rule.keywords.filter((k) => text.includes(k));
      const score = hits.length * rule.weight;
      return { type: rule.type, score, matched: hits };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scores.length === 0) {
    return { type: fb, confidence: 0, candidates: [], matched: [], isFallback: true };
  }

  const total      = scores.reduce((s, r) => s + r.score, 0);
  const top        = scores[0];
  const confidence = Math.round((top.score / total) * 100) / 100;

  return {
    type: top.type,
    confidence,
    candidates: scores.slice(0, max).map((s) => ({
      type:       s.type,
      confidence: Math.round((s.score / total) * 100) / 100,
    })),
    matched:    top.matched,
    isFallback: false,
  };
}
