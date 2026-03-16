// ============================================================
// lib/prompt-templates.ts
// Prompt 版本化管理 — 修改必须升版本号
//
// 变更日志：
// v1.0 — 初始版本，三段式 JSON 输出
// v1.1 — 增加风格基调注入，调整字数限制
// v1.2 — 合作场景结构化要求（4-5 个具体场景）
// ============================================================

export const PROMPT_VERSION = "v1.2";

interface PromptParams {
  partyAName: string;
  partyAAI:   string;
  partyBName: string;
  partyBBiz:  string;
  theme?:     string;
}

export function buildPrompt(params: PromptParams): {
  version: string;
  content: string;
} {
  const { partyAName, partyAAI, partyBName, partyBBiz, theme = "default" } = params;

  const toneGuide: Record<string, string> = {
    legal:    "严谨正式、权威专业",
    tech:     "技术前沿、简洁有力",
    medical:  "专业温和、安心可信",
    finance:  "稳重权威、数据导向",
    edu:      "积极亲切、鼓励启发",
    industry: "务实精准、结果导向",
    creative: "生动活泼、富有创意",
    default:  "专业商务、清晰简洁",
  };
  const tone = toneGuide[theme] ?? toneGuide.default;

  const content =
    `你是一位专业商业文案撰写师，擅长为企业撰写合作推介材料。\n` +
    `\n` +
    `请根据以下信息，生成结构化合作介绍内容，以 JSON 格式返回。\n` +
    `\n` +
    `【甲方信息】\n` +
    `- 公司名称：${partyAName}\n` +
    `- 核心 AI 能力：${partyAAI}\n` +
    `\n` +
    `【乙方信息】\n` +
    `- 公司名称：${partyBName}\n` +
    `- 业务简介：${partyBBiz}\n` +
    `\n` +
    `【文案语气要求】${tone}\n` +
    `\n` +
    `【输出格式】\n` +
    `严格按以下 JSON 格式输出，不要添加任何额外文字、注释或 Markdown 符号：\n` +
    `{\n` +
    `  "partyA": "甲方介绍，120-150字，重点突出 AI 技术能力和产品优势",\n` +
    `  "partyB": "乙方介绍，120-150字，突出行业地位和核心业务优势",\n` +
    `  "collab": "合作方案，280-320字，列举 4-5 个具体 AI 应用场景，每个场景说明应用方向、实现方式、预期价值"\n` +
    `}`;

  return { version: PROMPT_VERSION, content };
}
