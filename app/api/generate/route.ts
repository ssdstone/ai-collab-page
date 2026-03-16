// ============================================================
// app/api/generate/route.ts
// 智谱 AI API 代理（服务端）
// API Key 仅存于环境变量，绝不暴露到前端
// ============================================================

import { NextRequest, NextResponse } from "next/server";
import { buildPrompt } from "@/lib/prompt-templates";
import type { GenerateRequest, GenerateResponse } from "@/lib/skill-types";

// ── 输入校验 ─────────────────────────────────────────────────
function validateRequest(body: unknown): body is GenerateRequest {
  if (!body || typeof body !== "object") return false;
  const b = body as Record<string, unknown>;
  return (
    typeof b.partyAName === "string" && b.partyAName.trim().length > 0 &&
    typeof b.partyAAI   === "string" && b.partyAAI.trim().length   > 0 &&
    typeof b.partyBName === "string" && b.partyBName.trim().length > 0 &&
    typeof b.partyBBiz  === "string" && b.partyBBiz.trim().length  >= 10
  );
}

// ── 智谱 API 调用（含重试） ──────────────────────────────────
async function callZhipu(
  content: string,
  retries = 1,
): Promise<{ partyA: string; partyB: string; collab: string }> {
  const res = await fetch(
    "https://open.bigmodel.cn/api/paas/v4/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.ZHIPU_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model:           "glm-4",
        messages:        [{ role: "user", content }],
        temperature:     0.7,
        max_tokens:      1200,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(28_000),
    },
  );

  if (!res.ok) {
    const errText = await res.text().catch(() => "unknown error");
    throw new Error(`Zhipu API ${res.status}: ${errText}`);
  }

  const data    = await res.json() as {
    choices?: { message?: { content?: string } }[];
  };
  const rawText = data.choices?.[0]?.message?.content ?? "{}";

  let parsed: { partyA?: string; partyB?: string; collab?: string };
  try {
    parsed = JSON.parse(rawText) as typeof parsed;
  } catch {
    if (retries > 0) return callZhipu(content, retries - 1);
    throw new Error("AI 返回格式错误，请重试");
  }

  if (!parsed.partyA || !parsed.partyB || !parsed.collab) {
    if (retries > 0) return callZhipu(content, retries - 1);
    throw new Error("AI 返回内容不完整，请重试");
  }

  return {
    partyA: parsed.partyA,
    partyB: parsed.partyB,
    collab: parsed.collab,
  };
}

// ── 路由处理器 ───────────────────────────────────────────────
export async function POST(req: NextRequest) {
  if (!process.env.ZHIPU_API_KEY) {
    return NextResponse.json(
      { error: "服务配置错误：ZHIPU_API_KEY 未设置" },
      { status: 500 },
    );
  }

  let body: unknown;
  try {
    body = await req.json() as unknown;
  } catch {
    return NextResponse.json({ error: "请求格式错误" }, { status: 400 });
  }

  if (!validateRequest(body)) {
    return NextResponse.json(
      { error: "请填写完整信息（乙方业务描述至少 10 字）" },
      { status: 400 },
    );
  }

  const startTime = Date.now();
  const prompt    = buildPrompt(body);

  try {
    const sections = await callZhipu(prompt.content);
    const response: GenerateResponse = {
      sections,
      meta: {
        model:      "glm-4",
        durationMs: Date.now() - startTime,
        promptVer:  prompt.version,
      },
    };
    return NextResponse.json(response);
  } catch (err) {
    const message = err instanceof Error ? err.message : "生成失败，请重试";
    console.error("[/api/generate]", message);
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
