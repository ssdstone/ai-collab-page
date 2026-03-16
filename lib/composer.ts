// ============================================================
// lib/composer.ts
// HTML 合成器：Skill-2 风格主题 + AI 生成内容 → 完整 HTML
//
// 修复记录（Windows 兼容）：
// - 移除模板字符串中误用的变量插值
// - 所有字符串拼接使用显式方式，避免 CRLF 混入
// ============================================================

import type { StyleOutput, GenerateResponse } from "./skill-types";

interface ComposeInput {
  style:      StyleOutput;
  content:    GenerateResponse["sections"];
  partyAName: string;
  partyBName: string;
}

export function composeHTML(input: ComposeInput): string {
  const { style, content, partyAName, partyBName } = input;

  // CSS 变量块
  const cssVarBlock = Object.entries(style.cssVars)
    .map(([k, v]) => `    ${k}: ${v};`)
    .join("\n");

  // Google Fonts URL（去重字体名）
  const fontNames = [style.fontDisplay, style.fontBody]
    .filter((v, i, a) => a.indexOf(v) === i);
  const fontParam = fontNames
    .map((f) => `family=${f.replace(/ /g, "+")}:wght@400;600;700`)
    .join("&");

  const year = new Date().getFullYear();

  // 用数组拼接避免模板字面量在 Windows 上可能的 CRLF 问题
  const lines: string[] = [
    "<!DOCTYPE html>",
    '<html lang="zh-CN">',
    "<head>",
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    `  <title>${partyAName} × ${partyBName} · AI 合作方案</title>`,
    '  <link rel="preconnect" href="https://fonts.googleapis.com" />',
    '  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
    `  <link href="https://fonts.googleapis.com/css2?${fontParam}&display=swap" rel="stylesheet" />`,
    "  <style>",
    "    :root {",
    cssVarBlock,
    `      --font-display: "${style.fontDisplay}", serif;`,
    `      --font-body: "${style.fontBody}", sans-serif;`,
    "      --radius: 12px;",
    "      --max-w: 900px;",
    "    }",
    "    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }",
    "    body { font-family: var(--font-body); background: var(--bg); color: var(--text); line-height: 1.8; min-height: 100vh; }",
    "",
    "    /* 导航 */",
    "    .nav { position: sticky; top: 0; z-index: 100; background: var(--primary); padding: 0.85rem 2rem; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid rgba(255,255,255,0.08); }",
    "    .nav-logo { font-family: var(--font-display); color: var(--accent); font-size: 1.05rem; font-weight: 700; letter-spacing: 0.04em; }",
    "    .nav-badge { font-size: 0.72rem; color: rgba(255,255,255,0.45); border: 1px solid rgba(255,255,255,0.18); padding: 0.22rem 0.7rem; border-radius: 999px; white-space: nowrap; }",
    "",
    "    /* Hero */",
    "    .hero { background: var(--primary); text-align: center; padding: 5.5rem 2rem 4.5rem; }",
    "    .hero-eyebrow { font-size: 0.78rem; color: var(--accent); letter-spacing: 0.16em; text-transform: uppercase; margin-bottom: 1.1rem; }",
    "    .hero-title { font-family: var(--font-display); font-size: clamp(2rem, 5.5vw, 3.8rem); font-weight: 700; color: var(--hero-text); line-height: 1.18; margin-bottom: 1.2rem; }",
    "    .hero-title span { color: var(--accent); display: block; }",
    "    .hero-sub { font-size: 1rem; color: var(--muted); max-width: 500px; margin: 0 auto 2rem; line-height: 1.7; }",
    "    .hero-pill { display: inline-block; background: var(--accent); color: var(--primary); font-size: 0.8rem; font-weight: 700; padding: 0.4rem 1.3rem; border-radius: 999px; letter-spacing: 0.06em; }",
    "",
    "    /* Section */",
    "    .section { max-width: var(--max-w); margin: 0 auto; padding: 4.5rem 2rem; }",
    "    .section + .section { border-top: 1px solid var(--border); }",
    "    .section-label { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; color: var(--accent); margin-bottom: 0.6rem; }",
    "    .section-title { font-family: var(--font-display); font-size: clamp(1.6rem, 3.5vw, 2.4rem); font-weight: 700; color: var(--primary); margin-bottom: 1.5rem; line-height: 1.25; }",
    "    .section-body { font-size: 1rem; line-height: 1.95; opacity: 0.82; }",
    "",
    "    /* 合作卡片 */",
    "    .collab-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1.25rem; margin-top: 2rem; }",
    "    .collab-card { background: var(--card-bg); border: 1px solid var(--border); border-radius: var(--radius); padding: 1.6rem 1.4rem; transition: transform 0.2s, box-shadow 0.2s; }",
    "    .collab-card:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }",
    "    .collab-num { font-family: var(--font-display); font-size: 2.2rem; font-weight: 700; color: var(--accent); opacity: 0.35; line-height: 1; margin-bottom: 0.6rem; }",
    "    .collab-text { font-size: 0.93rem; line-height: 1.75; opacity: 0.8; }",
    "",
    "    /* Footer */",
    "    .footer { background: var(--primary); text-align: center; padding: 2.5rem 2rem; margin-top: 4rem; }",
    "    .footer-logo { font-family: var(--font-display); color: var(--accent); font-size: 1.1rem; font-weight: 700; margin-bottom: 0.5rem; }",
    "    .footer-copy { font-size: 0.78rem; color: rgba(255,255,255,0.3); }",
    "",
    "    /* 入场动画 */",
    "    @keyframes fadeUp { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }",
    "    .hero { animation: fadeUp 0.7s ease both; }",
    "    .section:nth-of-type(1) { animation: fadeUp 0.7s 0.1s ease both; }",
    "    .section:nth-of-type(2) { animation: fadeUp 0.7s 0.2s ease both; }",
    "    .section:nth-of-type(3) { animation: fadeUp 0.7s 0.3s ease both; }",
    "    .collab-card:nth-child(1) { animation: fadeUp 0.5s 0.35s ease both; }",
    "    .collab-card:nth-child(2) { animation: fadeUp 0.5s 0.42s ease both; }",
    "    .collab-card:nth-child(3) { animation: fadeUp 0.5s 0.49s ease both; }",
    "    .collab-card:nth-child(4) { animation: fadeUp 0.5s 0.56s ease both; }",
    "    .collab-card:nth-child(5) { animation: fadeUp 0.5s 0.63s ease both; }",
    "",
    "    @media (max-width: 640px) {",
    "      .nav { padding: 0.75rem 1rem; }",
    "      .hero { padding: 4rem 1.25rem 3.5rem; }",
    "      .section { padding: 3rem 1.25rem; }",
    "      .collab-grid { grid-template-columns: 1fr; }",
    "    }",
    "  </style>",
    "</head>",
    "<body>",
    "",
    "  <nav class=\"nav\">",
    `    <span class="nav-logo">${partyAName} × ${partyBName}</span>`,
    `    <span class="nav-badge">AI 合作方案 · ${style.displayName}</span>`,
    "  </nav>",
    "",
    "  <section class=\"hero\">",
    `    <p class="hero-eyebrow">Powered by AI · ${style.mood}</p>`,
    "    <h1 class=\"hero-title\">",
    `      ${partyAName}`,
    `      <span>× ${partyBName}</span>`,
    "    </h1>",
    "    <p class=\"hero-sub\">双方携手，以人工智能赋能业务创新，共同创造超越期待的合作价值</p>",
    `    <span class="hero-pill">${style.displayName}</span>`,
    "  </section>",
    "",
    "  <div class=\"section\">",
    "    <p class=\"section-label\">关于甲方</p>",
    `    <h2 class="section-title">${partyAName}</h2>`,
    `    <p class="section-body">${content.partyA}</p>`,
    "  </div>",
    "",
    "  <div class=\"section\">",
    "    <p class=\"section-label\">关于乙方</p>",
    `    <h2 class="section-title">${partyBName}</h2>`,
    `    <p class="section-body">${content.partyB}</p>`,
    "  </div>",
    "",
    "  <div class=\"section\">",
    "    <p class=\"section-label\">AI 合作方案</p>",
    "    <h2 class=\"section-title\">携手探索 · AI 赋能场景</h2>",
    `    <p class="section-body">${content.collab}</p>`,
    "  </div>",
    "",
    "  <footer class=\"footer\">",
    `    <p class="footer-logo">${partyAName} × ${partyBName}</p>`,
    `    <p class="footer-copy">© ${year} · 本文档由 AI 辅助生成</p>`,
    "  </footer>",
    "",
    "</body>",
    "</html>",
  ];

  // 统一使用 LF 换行，确保跨平台一致
  return lines.join("\n");
}
