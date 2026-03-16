"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { skillIdentify } from "@/lib/skill-identify";
import { skillStyle, getThemeByName, getAllThemes } from "@/lib/skill-style";
import { composeHTML } from "@/lib/composer";
import type { StyleOutput } from "@/lib/skill-types";

// ── 常量样式（避免行内对象每次渲染重建） ────────────────────
const S = {
  input: {
    display: "block",
    width: "100%",
    marginTop: "0.4rem",
    padding: "0.65rem 0.9rem",
    border: "1px solid #e2e8f0",
    borderRadius: 8,
    fontSize: "0.95rem",
    fontFamily: "inherit",
    background: "#f8fafc",
    color: "#0f172a",
    outline: "none",
  } satisfies React.CSSProperties,

  card: {
    background: "#fff",
    border: "1px solid #e2e8f0",
    borderRadius: 12,
    padding: "1.25rem 1.4rem",
  } satisfies React.CSSProperties,

  label: {
    display: "block",
    fontSize: "0.83rem",
    color: "#475569",
    fontWeight: 500,
  } satisfies React.CSSProperties,

  navBtn: (bg: string): React.CSSProperties => ({
    padding: "0.38rem 0.9rem",
    borderRadius: 7,
    border: "none",
    background: bg,
    color: "#fff",
    cursor: "pointer",
    fontSize: "0.82rem",
    fontWeight: 600,
    whiteSpace: "nowrap",
  }),
} as const;

type Status = "idle" | "running" | "error";

interface FormState {
  partyAName: string;
  partyAAI:   string;
  partyBName: string;
  partyBBiz:  string;
}

export default function HomePage() {
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    partyAName: "",
    partyAAI:   "",
    partyBName: "",
    partyBBiz:  "",
  });
  const [status,    setStatus]    = useState<Status>("idle");
  const [statusMsg, setStatusMsg] = useState("");
  const [styleOpts, setStyleOpts] = useState<StyleOutput[]>([]);
  const [showAll,   setShowAll]   = useState(false);

  const set =
    (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const isReady =
    form.partyAName.trim().length > 0 &&
    form.partyAAI.trim().length   > 0 &&
    form.partyBName.trim().length > 0 &&
    form.partyBBiz.trim().length  >= 10;

  async function generate(chosenTheme?: string) {
    setStatus("running");
    setStatusMsg("正在识别乙方业务类型…");
    setStyleOpts([]);

    try {
      // Step 1 — Skill-1
      const identified = skillIdentify({
        description:   form.partyBBiz,
        maxCandidates: 3,
      });

      // Step 2 — Skill-2
      const style = chosenTheme
        ? getThemeByName(chosenTheme)
        : skillStyle({
            businessType: identified.type,
            confidence:   identified.confidence,
            candidates:   identified.candidates,
          });

      // 中置信度：让用户选择风格
      if (style.ambiguous && !chosenTheme) {
        setStyleOpts(style.options ?? []);
        setStatus("idle");
        setStatusMsg(
          `置信度较低（${Math.round(identified.confidence * 100)}%），请手动选择风格`,
        );
        return;
      }

      setStatusMsg("AI 正在生成内容，约 5–10 秒…");

      // Step 3 — 调用 API 代理
      const res = await fetch("/api/generate", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ ...form, theme: style.themeName }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({ error: "网络错误" })) as {
          error?: string;
        };
        throw new Error(errBody.error ?? "生成失败");
      }

      const data = await res.json() as {
        sections: { partyA: string; partyB: string; collab: string };
        meta:     { model: string; durationMs: number; promptVer: string };
      };

      setStatusMsg("正在合成网页…");

      // Step 4 — 合成 HTML
      const html = composeHTML({
        style,
        content:    data.sections,
        partyAName: form.partyAName,
        partyBName: form.partyBName,
      });

      // Step 5 — 写入 sessionStorage 并跳转
      sessionStorage.setItem("gen:html",  html);
      sessionStorage.setItem("gen:style", JSON.stringify(style));
      sessionStorage.setItem("gen:meta",  JSON.stringify(data.meta));
      router.push("/preview");

    } catch (err) {
      setStatus("error");
      setStatusMsg(
        err instanceof Error ? err.message : "未知错误，请重试",
      );
    }
  }

  const allThemes = getAllThemes();

  return (
    <main style={{ minHeight: "100vh", background: "#f1f5f9" }}>

      {/* 顶部 banner */}
      <div style={{
        background: "#1B2A4A",
        padding: "1.25rem 2rem",
        display: "flex",
        alignItems: "center",
        gap: "1rem",
      }}>
        <div>
          <h1 style={{ color: "#fff", fontSize: "1.25rem", fontWeight: 700, lineHeight: 1.2 }}>
            AI 合作网页生成器
          </h1>
          <p style={{ color: "#94a3b8", fontSize: "0.8rem", marginTop: 2 }}>
            输入甲乙方信息 → Skill 自动匹配风格 → AI 生成内容 → 输出专属网页
          </p>
        </div>
      </div>

      <div style={{ maxWidth: 680, margin: "0 auto", padding: "2rem 1.25rem 4rem" }}>

        {/* 甲方信息 */}
        <div style={S.card}>
          <p style={{ fontWeight: 700, color: "#1B2A4A", fontSize: "0.9rem", marginBottom: "0.9rem" }}>
            甲方信息
          </p>
          <label style={S.label}>
            公司名称 <span style={{ color: "#ef4444" }}>*</span>
            <input
              value={form.partyAName}
              onChange={set("partyAName")}
              placeholder="例：阿里巴巴集团"
              style={S.input}
            />
          </label>
          <label style={{ ...S.label, marginTop: "0.9rem" }}>
            AI 功能 / 产品亮点 <span style={{ color: "#ef4444" }}>*</span>
            <textarea
              value={form.partyAAI}
              onChange={set("partyAAI")}
              placeholder="例：通义千问大模型、智能客服、AI 代码生成、图像识别…"
              rows={3}
              style={{ ...S.input, resize: "vertical" }}
            />
          </label>
        </div>

        {/* 乙方信息 */}
        <div style={{ ...S.card, marginTop: "1rem" }}>
          <p style={{ fontWeight: 700, color: "#1B2A4A", fontSize: "0.9rem", marginBottom: "0.9rem" }}>
            乙方信息
          </p>
          <label style={S.label}>
            公司名称 <span style={{ color: "#ef4444" }}>*</span>
            <input
              value={form.partyBName}
              onChange={set("partyBName")}
              placeholder="例：北京某律师事务所"
              style={S.input}
            />
          </label>
          <label style={{ ...S.label, marginTop: "0.9rem" }}>
            <span>
              主营业务描述 <span style={{ color: "#ef4444" }}>*</span>
              <span style={{ fontSize: "0.78rem", color: "#94a3b8", marginLeft: 6 }}>
                （至少 10 字，用于自动匹配风格）
              </span>
            </span>
            <textarea
              value={form.partyBBiz}
              onChange={set("partyBBiz")}
              placeholder="例：专注企业并购、知识产权诉讼、劳动仲裁的综合性律所，服务 500 强企业…"
              rows={4}
              style={{ ...S.input, resize: "vertical" }}
            />
            <span style={{
              fontSize: "0.75rem",
              marginTop: 4,
              display: "block",
              color: form.partyBBiz.length < 10 ? "#ef4444" : "#22c55e",
            }}>
              {form.partyBBiz.length} 字
              {form.partyBBiz.length < 10
                ? `（还需 ${10 - form.partyBBiz.length} 字）`
                : " ✓"}
            </span>
          </label>
        </div>

        {/* 低置信度风格选择器 */}
        {styleOpts.length > 0 && (
          <div style={{
            ...S.card,
            marginTop: "1rem",
            background: "#fffbeb",
            borderColor: "#fbbf24",
          }}>
            <p style={{ fontWeight: 600, color: "#92400e", marginBottom: "0.75rem", fontSize: "0.9rem" }}>
              ⚠ 检测到多种可能的风格，请选择：
            </p>
            <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
              {styleOpts.map((opt) => (
                <button
                  key={opt.themeName}
                  onClick={() => void generate(opt.themeName)}
                  style={{
                    padding: "0.4rem 1.1rem",
                    borderRadius: 999,
                    border: "1.5px solid #d97706",
                    background: "#fff",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: "#92400e",
                  }}
                >
                  {opt.displayName}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 手动选择风格（折叠） */}
        <div style={{ marginTop: "0.75rem" }}>
          <button
            onClick={() => setShowAll((v) => !v)}
            style={{
              fontSize: "0.8rem",
              color: "#2563eb",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {showAll ? "▲ 收起" : "▼ 手动选择风格（可选）"}
          </button>
          {showAll && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", marginTop: "0.6rem" }}>
              {allThemes.map((t) => (
                <button
                  key={t.themeName}
                  onClick={() => void generate(t.themeName)}
                  disabled={status === "running"}
                  style={{
                    padding: "0.35rem 0.9rem",
                    borderRadius: 999,
                    border: "1px solid #e2e8f0",
                    background: "#fff",
                    cursor: status === "running" ? "not-allowed" : "pointer",
                    fontSize: "0.8rem",
                    fontWeight: 500,
                    color: "#475569",
                  }}
                >
                  {t.displayName}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 状态提示 */}
        {statusMsg && (
          <p style={{
            marginTop: "1rem",
            fontSize: "0.88rem",
            padding: "0.6rem 0.9rem",
            borderRadius: 8,
            background: status === "error" ? "#fef2f2" : "#eff6ff",
            color:      status === "error" ? "#dc2626"  : "#1d4ed8",
            border:     `1px solid ${status === "error" ? "#fecaca" : "#bfdbfe"}`,
          }}>
            {status === "running" && "⟳ "}{statusMsg}
          </p>
        )}

        {/* 提交按钮 */}
        <button
          onClick={() => void generate()}
          disabled={!isReady || status === "running"}
          style={{
            width: "100%",
            marginTop: "1.25rem",
            padding: "0.9rem",
            borderRadius: 10,
            border: "none",
            background: !isReady || status === "running" ? "#94a3b8" : "#1B2A4A",
            color: "#fff",
            fontWeight: 700,
            fontSize: "1rem",
            cursor: !isReady || status === "running" ? "not-allowed" : "pointer",
            transition: "background 0.2s",
          }}
        >
          {status === "running" ? "生成中…" : "生成网页 →"}
        </button>

        {/* 流程说明 */}
        <div style={{ marginTop: "2rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {[
            "① Skill 识别业务类型",
            "② Skill 匹配风格主题",
            "③ AI 生成三段内容",
            "④ 合成输出 HTML",
          ].map((s) => (
            <span
              key={s}
              style={{
                fontSize: "0.75rem",
                color: "#64748b",
                background: "#fff",
                border: "1px solid #e2e8f0",
                borderRadius: 6,
                padding: "0.25rem 0.6rem",
              }}
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
