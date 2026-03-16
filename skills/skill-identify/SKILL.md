---
name: skill-identify
version: 1.1.0
description: >
  识别乙方公司的业务类型。输入业务描述文本，通过关键词权重匹配
  返回业务类型、置信度、候选列表及命中关键词。
  置信度 < 0.6 时调用方应介入（弹出选择器或使用兜底类型）。
---

# Skill-1：业务类型识别

## 职责范围

- 输入乙方业务描述文本
- 匹配预定义关键词规则库
- 返回结构化识别结果（含置信度）

本 Skill **不负责**风格选取，只负责分类识别。

---

## 输入 Schema

```typescript
interface IdentifyInput {
  description:    string;   // 必填，乙方业务描述
  maxCandidates?: number;   // 选填，返回候选数，默认 3
  fallback?:      string;   // 选填，无匹配时兜底类型，默认 "default"
}
```

### 约束

| 字段 | 约束 |
|---|---|
| `description` | 非空字符串；纯空格视为空输入 |
| `maxCandidates` | 整数，范围 1–10，默认 3 |
| `fallback` | 必须是合法的 BusinessType 枚举值 |

---

## 输出 Schema

```typescript
interface IdentifyOutput {
  type:       BusinessType;                              // 主要识别结果
  confidence: number;                                    // 0–1，保留两位小数
  candidates: { type: BusinessType; confidence: number }[]; // 降序排列
  matched:    string[];                                  // 命中的关键词
  isFallback: boolean;                                   // 是否使用了兜底
}
```

---

## BusinessType 枚举

| 值 | 适用场景 | 核心关键词示例 |
|---|---|---|
| `legal` | 律所、法务、合规 | 律师、事务所、诉讼、仲裁、合规 |
| `tech` | 科技、AI、互联网 | 科技、AI、人工智能、云计算、软件 |
| `medical` | 医疗、健康、生命科学 | 医疗、健康、医院、生命科学、制药 |
| `finance` | 金融、银行、投资 | 金融、银行、投资、基金、证券 |
| `edu` | 教育、培训 | 教育、培训、学院、课程、在线教育 |
| `industry` | 制造、工业、工程 | 制造、工业、工程、机械、能源 |
| `creative` | 媒体、广告、设计 | 媒体、广告、创意、设计、品牌 |
| `default` | 兜底（无匹配时） | — |

---

## 置信度规则

```
总分 = 所有类型命中关键词数之和
某类型置信度 = 该类型命中数 / 总分

≥ 0.6 → 高置信度，调用方直接使用
0.4–0.6 → 中置信度，调用方应展示候选供用户选择
< 0.4  → 低置信度，调用方使用 fallback（default）
```

---

## 冲突处理规则

1. 多类型同时命中时，取得分最高者为 `type`，其余按分数降序放入 `candidates`
2. 得分相同时，按 RULES 数组中的定义顺序优先
3. `candidates` 数量受 `maxCandidates` 限制
4. 空输入或无命中 → `isFallback: true`，`confidence: 0`，`candidates: []`

---

## 代码实现位置

`lib/skill-identify.ts`

---

## 变更日志

| 版本 | 变更内容 |
|---|---|
| 1.0.0 | 初始版本，7 种业务类型，基础关键词匹配 |
| 1.1.0 | 扩展每种类型关键词数量至 15+；新增 `isFallback` 字段 |
