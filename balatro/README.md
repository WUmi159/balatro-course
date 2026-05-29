# balatro · 小丑牌第 1 轮代码

Balatro 风格扑克 + 小丑牌组合游戏的核心循环实现。对应文档：父目录 `01-第1轮-PRD-小丑牌核心循环.html` 和 `01-第1轮-DESIGN-小丑牌核心循环.html`。

## 跑起来

```bash
npm install
npm run dev      # http://localhost:5173/
```

构建：

```bash
npm run build    # 输出到 dist/，必须 0 error 0 warning
npm run preview  # 预览构建产物
```

## 技术栈

- Vue 3（`<script setup>` + 单例 reactive store）
- Vite 8
- 原生 CSS，无 Tailwind
- 字体：Google Fonts CDN（Press Start 2P / VT323 / Inter）
- 无后端 / 无 API key / 无登录

## 文件结构

```
src/
├── main.js               # 入口
├── store.js              # reactive store + 牌型识别 + Joker 库 + 计分公式
├── App.vue               # 状态机路由 + 设置齿轮
├── style.css             # 全局样式
└── components/
    ├── SideBar.vue       # 左侧 HUD
    ├── GameArea.vue      # 主区三段 grid + 动效时间线 + AI 出牌
    ├── PokerCard.vue     # 扑克牌
    ├── JokerCard.vue     # 小丑牌
    ├── ShopView.vue      # 商店
    ├── EndView.vue       # 通关 / 失败
    └── SettingsModal.vue # 设置面板
```

## 玩法

3 关盲注（300 / 500 / 800）→ 每关 4 手 + 3 弃 → 通关进商店买 Joker → 大盲注通关赢。

详细规则、计分公式、Joker 效果、动效时间线参考父目录的 PRD 文档。
