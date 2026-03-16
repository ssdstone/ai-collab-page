---
name: skill-style
version: 1.0.0
description: >
  根据 Skill-1 输出的业务类型和置信度，选取最匹配的视觉风格主题。
  输出包含 CSS 变量、字体方案、风格气质描述。
  置信度不足时标记 ambiguous 并提供候选列表。
---

# Skill-2：风格主题选取

## 职责范围

- 接收 Skill-1 的输出（businessType + confidence）
- 从主题库中选取对应风格
- 输出完整的 CSS 变量集合和字体方案

本 Skill **不负责**内容生成，只负责视觉风格决策。

---

## 输入 Schema

```typescript
interface StyleInput {
  businessType: BusinessType;  // 来自 Skill-1 的 type 字段
  confidence:   number;        // 来自 Skill-1 的 confidence 字段
  candidates?:  { type: BusinessType; confidence: number }[];
}
```

---

## 输出 Schema

```typescript
interface StyleOutput {
  themeName:   string;                   // 主题唯一标识
  displayName: string;                   // 人类可读名称
  cssFile:     string;                   // 对应 CSS 文件名
  fontDisplay: string;                   // 标题展示字体
  fontBody:    string;                   // 正文字体
  mood:        string;                   // 风格气质关键词
  cssVars:     Record<string, string>;   // CSS 变量键值对
  ambiguous:   boolean;                  // true = 需用户确认
  options?:    StyleOutput[];            // 候选主题列表
}
```

### cssVars 必须包含的变量

| 变量 | 说明 |
|---|---|
| `--primary` | 主色（导航、Hero 背景） |
| `--accent` | 强调色（按钮、标签、数字） |
| `--bg` | 页面背景色 |
| `--text` | 正文文字颜色 |
| `--card-bg` | 卡片背景色 |
| `--border` | 边框颜色 |
| `--hero-text` | Hero 区文字颜色 |
| `--muted` | 次要文字颜色（带透明度） |

---

## 主题库

| themeName | displayName | 主色 | 强调色 | 字体 |
|---|---|---|---|---|
| `legal` | 商务正式风 | `#1a2744` 深海军蓝 | `#c9a84c` 金色 | Noto Serif SC |
| `tech` | 科技极客风 | `#0a0e1a` 深空黑 | `#00d4ff` 电蓝 | JetBrains Mono |
| `medical` | 医疗清洁风 | `#0c4a6e` 深青蓝 | `#0ea5e9` 天蓝 | Noto Sans SC |
| `finance` | 金融稳健风 | `#0f3324` 深绿 | `#d4a843` 金色 | EB Garamond |
| `edu` | 教育活力风 | `#7c3aed` 紫色 | `#ea580c` 橙色 | Nunito |
| `industry` | 工业极简风 | `#1c2532` 钢铁灰 | `#ef4444` 红色 | IBM Plex Mono |
| `creative` | 创意张扬风 | `#18181b` 黑色 | `#db2777` 品红 | Syne |
| `default` | 通用商务风 | `#1e3a5f` 深蓝 | `#2563eb` 蓝色 | Noto Sans SC |

---

## 置信度降级策略

```
confidence ≥ 0.6  → 直接返回匹配主题，ambiguous: false
confidence 0.4–0.6 → 返回主题 + options 候选，ambiguous: true
confidence < 0.4  → 返回 default 主题，ambiguous: false
```

当 `ambiguous: true` 时，调用方（前端）应展示风格选择器，
让用户从 `options` 中手动选择，然后以 `getThemeByName(name)` 获取最终主题。

---

## 代码实现位置

`lib/skill-style.ts`

导出函数：
- `skillStyle(input)` — 主函数
- `getThemeByName(name)` — 按名称获取（用户手动选择后调用）
- `getAllThemes()` — 获取全量主题列表（供 UI 展示）

---

## 变更日志

| 版本 | 变更内容 |
|---|---|
| 1.0.0 | 初始版本，8 种主题，三段置信度策略 |
