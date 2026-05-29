# 小丑牌（Balatro 风格）核心循环

B2 课程产物：用「PRD + DESIGN + 代码实施」三段式分工，AI 同事协作落地一款 Balatro 风格的扑克 + 小丑牌组合游戏。

本仓库包含课程 6 轮迭代的全部素材：每一轮的 PRD/DESIGN 高保真 HTML 文档 + 对应可运行的代码版本。

## 仓库结构

```
0689/
├── 01-第1轮-PRD-小丑牌核心循环.html       # 第 1 轮 PRD（v7）
├── 01-第1轮-DESIGN-小丑牌核心循环.html    # 第 1 轮 DESIGN
├── balatro/                              # 第 1 轮代码实现（Vue 3 + Vite）
└── （后续轮次会追加 02 / 03 / ... 文档与代码）
```

## 第 1 轮：核心循环 + 设置 + 动效 + AI

完整 Balatro 玩法循环：3 关盲注 + 商店 + 6 张 Joker 候选库 + 弃牌 + 设置面板 + 4 类动效 + 本地 AI 启发式出牌。

### 跑起来

```bash
cd balatro
npm install
npm run dev
```

打开 `http://localhost:5173/` 即可玩。无后端 / 无登录 / 无 API key。

### 技术栈

- Vue 3（`<script setup>` + reactive 单例 store）
- Vite 8（构建 + 热更新）
- 原生 CSS（深蓝水纹主题）
- 字体：Google Fonts CDN（Press Start 2P / VT323 / Inter）

## 课程进度

| 轮次 | 主题 | 状态 |
|------|------|------|
| 1 | 核心循环 + 设置 + 动效 + AI | ✓ |
| 2 | 学员动手小改动 | 待开始 |
| 3 | 配乐 + 粒子升级 | 待开始 |
| 4 | agent-browser 自动化验收 | 待开始 |
| 5 | Tauri 跨端打包 | 待开始 |
| 6 | DeepSeek 真 LLM 接入 | 待开始 |

## License

MIT，详见 `LICENSE`。
