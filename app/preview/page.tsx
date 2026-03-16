"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { StyleOutput } from "@/lib/skill-types";

interface Meta {
  model:      string;
  durationMs: number;
  promptVer:  string;
}

type ViewportKey = "desktop" | "tablet" | "mobile";

const VIEWPORTS: { key: ViewportKey; label: string; width: string }[] = [
  { key: "desktop", label: "桌面端",    width: "100%"  },
  { key: "tablet",  label: "平板 768px", width: "768px" },
  { key: "mobile",  label: "手机 375px", width: "375px" },
];

const navBtn = (bg: string, disabled = false): React.CSSProperties => ({
  padding:     "0.38rem 0.9rem",
  borderRadius: 7,
  border:      "none",
  background:  disabled ? "#334155" : bg,
  color:       "#fff",
  cursor:      disabled ? "not-allowed" : "pointer",
  fontSize:    "0.82rem",
  fontWeight:  600,
  whiteSpace:  "nowrap",
  opacity:     disabled ? 0.5 : 1,
});

export default function PreviewPage() {
  const router    = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [html,      setHtml]      = useState<string>("");
  const [style,     setStyle]     = useState<StyleOutput | null>(null);
  const [meta,      setMeta]      = useState<Meta | null>(null);
  const [ready,     setReady]     = useState(false);
  const [viewport,  setViewport]  = useState<ViewportKey>("desktop");
  const [copied,    setCopied]    = useState(false);

  useEffect(() => {
    const h = sessionStorage.getItem("gen:html");
    const s = sessionStorage.getItem("gen:style");
    const m = sessionStorage.getItem("gen:meta");
    if (!h) {
      router.replace("/");
      return;
    }
    setHtml(h);
    if (s) setStyle(JSON.parse(s) as StyleOutput);
    if (m) setMeta(JSON.parse(m) as Meta);
    setReady(true);
  }, [router]);

  // 切换视口宽度
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const target = VIEWPORTS.find((v) => v.key === viewport);
    iframe.style.width = target?.width ?? "100%";
  }, [viewport]);

  function handleDownload() {
    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href     = url;
    a.download = "collaboration-page.html";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleNewWindow() {
    const w = window.open("", "_blank");
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard API 在非 HTTPS 或部分浏览器下不可用，静默失败
    }
  }

  if (!ready) {
    return (
      <div style={{
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        height:         "100vh",
        color:          "#94a3b8",
        fontSize:       "0.9rem",
      }}>
        加载中…
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>

      {/* 操作栏 */}
      <div style={{
        background:    "#1B2A4A",
        padding:       "0.6rem 1.25rem",
        display:       "flex",
        alignItems:    "center",
        gap:           "0.6rem",
        flexShrink:    0,
        flexWrap:      "wrap",
        borderBottom:  "1px solid rgba(255,255,255,0.08)",
      }}>
        <button onClick={() => router.push("/")}  style={navBtn("#334155")}>← 重新生成</button>
        <button onClick={handleNewWindow}          style={navBtn("#2563eb")}>在新窗口打开</button>
        <button onClick={handleDownload}           style={navBtn("#059669")}>下载 HTML</button>
        <button onClick={() => void handleCopy()}  style={navBtn(copied ? "#7c3aed" : "#475569")}>
          {copied ? "已复制 ✓" : "复制代码"}
        </button>

        {/* 右侧元信息 */}
        <div style={{ marginLeft: "auto", display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          {style && (
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
              风格：<span style={{ color: "#93c5fd", fontWeight: 600 }}>{style.displayName}</span>
              &nbsp;·&nbsp;{style.mood}
            </span>
          )}
          {meta && (
            <span style={{ fontSize: "0.75rem", color: "#64748b" }}>
              耗时：<span style={{ color: "#86efac" }}>{(meta.durationMs / 1000).toFixed(1)}s</span>
              &nbsp;·&nbsp;{meta.model}
              &nbsp;·&nbsp;Prompt {meta.promptVer}
            </span>
          )}
        </div>
      </div>

      {/* 视口切换条 */}
      <div style={{
        background: "#0f172a",
        padding:    "0.35rem 1.25rem",
        display:    "flex",
        gap:        "0.5rem",
        alignItems: "center",
        flexShrink: 0,
      }}>
        <span style={{ fontSize: "0.72rem", color: "#475569", marginRight: 4 }}>预览：</span>
        {VIEWPORTS.map((v) => (
          <button
            key={v.key}
            onClick={() => setViewport(v.key)}
            style={{
              fontSize:     "0.72rem",
              color:        viewport === v.key ? "#93c5fd" : "#64748b",
              background:   "none",
              border:       `1px solid ${viewport === v.key ? "#3b82f6" : "#1e293b"}`,
              borderRadius: 4,
              padding:      "0.15rem 0.5rem",
              cursor:       "pointer",
              fontWeight:   viewport === v.key ? 600 : 400,
            }}
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* iframe 预览区 */}
      <div style={{
        flex:            1,
        overflow:        "auto",
        background:      "#0f172a",
        display:         "flex",
        justifyContent:  "center",
        alignItems:      "flex-start",
        padding:         viewport === "desktop" ? 0 : "1rem",
      }}>
        <iframe
          ref={iframeRef}
          srcDoc={html}
          style={{
            width:      "100%",
            height:     viewport === "desktop" ? "100%" : "calc(100vh - 120px)",
            minHeight:  600,
            border:     "none",
            background: "#fff",
            transition: "width 0.3s ease",
            borderRadius: viewport === "desktop" ? 0 : 8,
          }}
          title="网页预览"
          sandbox="allow-same-origin allow-scripts"
        />
      </div>
    </div>
  );
}
