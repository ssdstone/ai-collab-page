# AI 合作网页生成平台

输入甲乙方信息，Skill 引擎自动匹配风格，智谱 GLM-4 生成内容，输出专属合作 HTML 网页。

---

## 快速启动（Windows 11）

### 第一步：安装 Node.js

推荐使用 **nvm-windows** 管理 Node 版本：

1. 下载安装包：https://github.com/coreybutler/nvm-windows/releases
2. 下载 `nvm-setup.exe`，双击安装，一路 Next
3. 打开 **PowerShell（管理员）**，执行：

```powershell
nvm install 20
nvm use 20
node --version   # 应输出 v20.x.x
```

### 第二步：安装 pnpm

```powershell
npm install -g pnpm
pnpm --version   # 应输出 8.x.x 以上
```

> 如遇 "无法加载脚本" 错误，以管理员身份执行：
> `Set-ExecutionPolicy RemoteSigned -Scope CurrentUser`

### 第三步：配置 API Key

```powershell
# 复制示例文件
Copy-Item .env.local.example .env.local

# 用 VS Code 打开编辑
code .env.local
```

将 `your_zhipu_api_key_here` 替换为你的智谱 AI API Key。
获取地址：https://open.bigmodel.cn/usercenter/apikeys

### 第四步：安装依赖并启动

```powershell
pnpm install
pnpm dev
```

打开浏览器访问 http://localhost:3000

### 第五步：运行测试

```powershell
pnpm test
# 预期：所有测试通过
```

---

## 部署到 Vercel

```powershell
# 1. 初始化 Git（如果还没有）
git init
git add .

# 2. 确认 .env.local 没有被追踪
git status   # 不应看到 .env.local

# 3. 提交并推送到 GitHub
git commit -m "feat: initial commit"
git remote add origin https://github.com/YOUR_NAME/ai-collab-page.git
git push -u origin main
```

然后在 Vercel 控制台：
1. Import 这个 GitHub 仓库
2. Settings → Environment Variables → 添加 `ZHIPU_API_KEY`
3. Redeploy

---

## 项目结构

```
ai-collab-page/
├── app/
│   ├── page.tsx                    # 主页面（输入表单）
│   ├── preview/page.tsx            # 预览页（iframe + 下载）
│   ├── api/generate/route.ts       # 智谱 API 代理（服务端）
│   ├── layout.tsx
│   └── globals.css
├── lib/
│   ├── skill-types.ts              # 类型契约
│   ├── skill-identify.ts           # Skill-1：业务类型识别
│   ├── skill-style.ts              # Skill-2：风格主题选取
│   ├── composer.ts                 # HTML 合成器
│   └── prompt-templates.ts         # Prompt 版本管理
├── skills/
│   ├── skill-identify/SKILL.md     # Skill-1 规范文档
│   └── skill-style/SKILL.md        # Skill-2 规范文档
├── styles/
│   ├── theme-legal.css             # 商务正式风
│   ├── theme-tech.css              # 科技极客风
│   ├── theme-medical.css           # 医疗清洁风
│   ├── theme-finance.css           # 金融稳健风
│   ├── theme-edu.css               # 教育活力风
│   ├── theme-industry.css          # 工业极简风
│   ├── theme-creative.css          # 创意张扬风
│   └── theme-default.css           # 通用商务风（兜底）
├── tests/
│   ├── skill-identify.test.ts
│   └── skill-style.test.ts
├── .editorconfig                   # 统一换行符（LF）
├── .gitattributes                  # Git 换行符配置
├── .gitignore
├── .env.local.example              # 环境变量模板
├── vercel.json
└── README.md
```

---

## Skill 流程

```
乙方业务描述
    │
    ▼
Skill-1 skillIdentify()       ← skills/skill-identify/SKILL.md
  关键词匹配 → { type, confidence, candidates }
    │
    ├─ confidence ≥ 0.6  → 直接进 Skill-2
    ├─ confidence 0.4-0.6 → 弹出风格选择器
    └─ confidence < 0.4  → 使用 default 主题
    │
    ▼
Skill-2 skillStyle()          ← skills/skill-style/SKILL.md
  → { cssVars, fonts, mood, ambiguous }
    │
    ▼
POST /api/generate → 智谱 GLM-4
  → { partyA, partyB, collab }
    │
    ▼
composeHTML() → 完整 HTML（LF 换行）
```

---

## 常见 Windows 问题

| 问题 | 解决方法 |
|---|---|
| pnpm 命令无法运行 | 以管理员身份执行 `Set-ExecutionPolicy RemoteSigned` |
| 端口 3000 被占用 | `pnpm dev -- --port 3001` |
| 生成的 HTML 换行异常 | 检查 `.gitattributes` 是否存在；`git config --global core.autocrlf false` |
| node_modules 安装缓慢 | `pnpm config set registry https://registry.npmmirror.com` |
| VS Code 提示 CRLF | 右下角点击 CRLF 改为 LF，或全局设置 `"files.eol": "\n"` |
