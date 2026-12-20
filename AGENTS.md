# AGENTS.md — 棱镜人格 · Prism MBTI

本文件为本仓库提供开发与协作指引（公开 MIT 仓库，**严禁写入任何私钥、令牌或本地私有路径表**）。

## 项目概况

- **应用名称**：棱镜人格 · MBTI 深度测评（`prism-mbti` / slug `mbti-test`）
- **当前版本**：`v1.2.0`（MIT License）
- **技术栈**：Vite 6 + React 19 + TypeScript + Vitest + sharp（开发期图片处理），纯前端本地离线计算，无后端与隐私上传
- **在线体验**：https://qazmlp369.github.io/my-products-site/apps/mbti-test/
- **开源双仓**：
  - GitHub (`origin`)：`https://github.com/qazmlp369/prism-mbti.git`（主分支 `main`）
  - Gitee (`gitee`)：`https://gitee.com/XiongPeng03/prism-mbti.git`（主分支 `main`）

## 核心架构

- `src/data/questions.ts`：60 题原创中文情境量表（覆盖 `EI`/`SN`/`TF`/`JP`/`AT` 五维，每维严格 6 正 6 反；含 28 题快速精简子集）。
- `src/data/types.ts` & `src/data/cognitive.ts`：16 型人格全量中文档案（含高压失衡态自救）与 Grant-Brownsword 荣格八维映射。
- `src/data/portraits.ts` & `public/portraits/*.webp`：16 套独立动漫风格角色立绘（`640×800` WebP，按需加载）；由 `scripts/generate-portraits.mjs` 生成，也可把自定义立绘放入本地忽略目录 `raw-portraits/<type>.jpg|png` 后执行 `npm run portraits:sync` 一键替换。
- `src/engine/scoring.ts`：7 级李克特连续谱计分、50%~56% 边缘双栖检测、荣格八维活跃度动态估算。
- `src/engine/telemetry.ts`：纯本地潜意识作答行为观察引擎（停留时长、切屏自动暂停、改选轨迹、最纠结之题、本能之题、动态隐藏称号与时段签文）。
- `src/engine/poster.ts`：Canvas 2D 异步绘制 `1080×1780` 带人物立绘超清杂志封面 PNG 海报（内置中文避头尾标点断行引擎 `wrapTextLines`）。
- `src/components/SichuanOperaMasks.tsx` & `src/components/UnmaskCeremony.tsx`：融合四川元素的「锦官戏台 · 川剧变脸」互动揭晓仪式（4 张原创国潮全脸川剧脸谱、红金折扇与一键水袖三连变脸动效）。
- `src/components/EasterEggEnvelope.tsx`：文末可拆封火漆信封「潜意识观察档案」彩蛋。

## 常用命令

```bash
npm run dev            # 本地开发预览
npm run typecheck      # TypeScript 严格校验（tsc --noEmit）
npm test               # Vitest 全量单元测试（题库均衡、16型映射、行为彩蛋）
npm run portraits:build # 重新生成 16 套原创动漫立绘 WebP
npm run portraits:sync  # 使用 raw-portraits/ 中自定义图片裁剪覆盖 WebP
npm run build          # 类型校验 + Vite 静态打包（base: './' 全相对路径）
```

## 发版与安全红线

- 构建产物 `dist/` 必须保持纯相对路径（`./assets/...`、`./portraits/...`、`./icon.svg`），适配子路径静态托管。
- 本仓为 MIT 公开仓：**严禁**提交 `.env`、`raw-portraits/`、`.local-handoff.md`、任何个人密钥或内部私有运维路径表。
- 发版流程统一遵循本机全局技能 `xp-product-release` 的 `mbti-test` 配置卡（测试 → 构建 → 推开源双仓与 Tag → 同步展示官网并公网验真）。
