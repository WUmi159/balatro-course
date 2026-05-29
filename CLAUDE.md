# CLAUDE.md

本文件给后续在此仓库工作的 Claude Code 实例提供上下文。

## 仓库定位

B2 课程「PRD → DESIGN → 代码」三段式产物。每一轮包含三份高保真 HTML 文档（PRD / DESIGN / 实施指引）+ 一个可运行代码版本。课程目标是在 6 轮内把 Balatro 风格的小丑牌游戏从需求文档逐步实现到跨端打包 + LLM 接入。

## 目录约定

- `0X-第X轮-PRD-xxx.html` / `0X-第X轮-DESIGN-xxx.html` —— 每轮的需求与设计文档（HTML 单文件，独立可看）
- `balatro/` —— 第 1 轮起的代码实现，**所有轮次共用同一份代码目录**（后续轮次在 balatro/ 上增量改）
- `.claude/` —— 项目级 Claude Code 配置（agents / skills / settings）

## 工作流约定（PRD §11 工程化约束）

- **1 轮 = 1 commit**：每轮实施完只产生一个 commit，message 格式 `feat: 第 N 轮 - 主题（vX.Y.0）`
- **歧义按文档锁定值走，不要中途问用户**：PRD §10 硬约束 + §6 文案锁定 + §3 数值锁定 是兜底
- **实施走 fullstack-engineer 子代理**，主 agent 不直接写代码（污染上下文 + 慢）
- **不要写中间总结 .md 文件**：除 README.md / CLAUDE.md 外
- **build 校验放最后**：所有改动完一次性 `npm install && npm run build`，0 error 0 warning
- **独立 Read / Bash 并行**

## 第 1 轮代码（balatro/）

技术栈：Vue 3 + Vite + 原生 CSS，无 TypeScript、无 Tailwind、无后端、无 API key。

文件结构：
- `src/store.js` —— reactive 单例 store + 牌型识别 + Joker 库 + 计分公式
- `src/App.vue` —— 状态机路由（playing / shop / won / lost）+ 右上角设置齿轮
- `src/components/SideBar.vue` —— 左侧 HUD 所有面板
- `src/components/GameArea.vue` —— 主区三段 grid + §5.1 完整动效时间线 + AI 出牌枚举
- `src/components/PokerCard.vue` / `JokerCard.vue` —— 卡片视觉
- `src/components/ShopView.vue` / `EndView.vue` / `SettingsModal.vue` —— 商店 / 结束 / 设置

常用命令（在 `balatro/` 下跑）：
```bash
npm install        # 装依赖
npm run dev        # 启动 dev server（默认 http://localhost:5173/）
npm run build      # 构建到 dist/，必须 0 error 0 warning
npm run preview    # 预览构建产物
```

## 已知踩坑（v5 → v7 累计）

详见 PRD §10 全部 12 条。常见的：

- **Vue 3 reactive Set 的 mutation 不可靠**：`store.selectedIds.add/delete` 不触发依赖更新；必须 `store.selectedIds = new Set(...)` 整体替换
- **v-for `:ref` 内联函数 + reactive Set `.has()` 在模板里同用** 会导致首次渲染只完成第一项就静默中断；改用工厂函数 `setHandCardRef(card.id)` + computed `selectedIdsArray.includes()`
- **手牌段 padding 排布**：选中态牌 transform 上移会被段顶裁，需用 `align-items: flex-end` + `padding-top` 留缓冲
- **牌堆位置**：必须 `position: absolute` 内嵌出牌区（PlayArea 设 `position: relative`），不要 `fixed` 浮 viewport（v6 翻车）
- **大盲注通关 → won**：`playCards` 通关判断先查 `currentBlindIndex >= BLINDS.length - 1`，不要无脑进商店
- **字体分工**：中文用 Inter + PingFang SC + Microsoft YaHei；VT323 只渲染数字；Press Start 2P 只渲染英文装饰

## 后续轮次预告

| 轮次 | 主题 | 主要改动点 |
|------|------|-----------|
| 2 | 学员动手小改动 | 在 balatro/ 上做小幅功能调整，学员熟悉代码 |
| 3 | 配乐 + 粒子升级 | 接 Howler 加载 mp3、计分粒子爆炸、通关撒金币 |
| 4 | agent-browser 自动化验收 | 装浏览器自动化 skill，跑 §八 验收清单 |
| 5 | Tauri 跨端打包 | Mac / Win / Android / iOS 五端 |
| 6 | DeepSeek 真 LLM 接入 | 把本地启发式 AI 换成真 LLM 调用 |
