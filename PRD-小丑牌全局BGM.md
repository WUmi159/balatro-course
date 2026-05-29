# PRD · 小丑牌全局 BGM 背景音乐

**课程阶段**：B2 · 第 3 轮（配乐部分）/ 共 6 轮
**文档版本**：v1.0
**日期**：2026-05-29
**关联文档**：`01-第1轮-PRD-小丑牌核心循环.html`（原始 PRD，BGM 滑块已在第 1 轮完成 UI）

---

## §1 一句话定位

为已有的小丑牌游戏补接全局循环 BGM，根据对局 / 商店 / 通关 / 失败四个场景自动切换音乐，把第 1 轮做好却沉默的 BGM 滑块真正激活。

---

## §2 目标用户与场景

**用户**：在浏览器里体验这个教学版小丑牌游戏的学员或玩家。

**使用场景全流程**：

| 阶段 | 当前体验（无 BGM） | 期望体验（有 BGM） |
|------|-----------------|-----------------|
| 打开页面，还没点任何按钮 | 静默 | 静默（浏览器 autoplay 限制，合规） |
| 首次点击「开始游戏」或任意按钮 | 静默 | BGM 淡入，进入对局主题曲 |
| 对局中（playing 状态） | 静默 | 紧张感的循环 BGM，烘托出牌决策氛围 |
| 进商店（shop 状态） | 静默 | 轻松感的购物 BGM，与对局形成情绪对比 |
| 通关（won 状态） | 静默 | 欢快短循环，配合胜利画面 |
| 失败（lost 状态） | 静默 | 低沉循环，配合失败画面 |
| 切换到其他 tab / 最小化窗口 | — | BGM 自动暂停，切回来继续播 |
| 拖动 BGM 音量滑块（已有 UI） | 滑块动，无声音变化 | 音量实时联动，0 视为静音 |
| 刷新页面 | — | 音量设置保持（读 localStorage） |

**现状替代方案**：玩家自己开 Spotify 放音乐，体验割裂，Joker 风格氛围无从建立。

---

## §3 核心价值主张

Balatro 原作的核心记忆点之一就是那首爵士/电子混音 BGM——玩家会把音乐和「再来一局」的冲动绑定在一起。当前教学版在视觉上已经高度还原，但全程静音使沉浸感折损严重。BGM 的作用不只是好听，而是：

1. **节奏锚点**：循环的节拍让玩家进入心流，减少出牌犹豫感
2. **场景切换感知**：进商店时音乐变轻松，玩家不需要看 UI 就知道「安全了，可以逛」
3. **情绪放大器**：通关时音乐欢快，失败时音乐压抑，强化游戏反馈

已有 BGM 滑块但沉默，这是一个正在等待「接线」的基础设施，本轮只需补上那段接线。

---

## §4 功能清单（MVP）

### P0 · 必须做，否则 MVP 不成立

**US-01 · 首次交互后自动播放**
作为玩家，我希望在我第一次点击页面上任何按钮后，背景音乐自动淡入开始播放，以便不需要手动找播放按钮，同时也不触发浏览器 autoplay 拦截报错。

- 验收：首次 `pointerdown` / `keydown` 后 BGM 在 0.5 秒内淡入；控制台无 `NotAllowedError`
- 验收：刷新页面后，重新等待首次交互才播放（不自动抢播）

**US-02 · 循环播放，不断流**
作为玩家，我希望 BGM 在整个游戏过程中无缝循环，不会播完就静音，以便维持游戏氛围。

- 验收：单首曲目播放到结尾后，自动从头重新播放，无明显停顿
- 验收：切换游戏状态时，旧曲目停止，新曲目接上，中间不出现超过 0.3 秒的完全静音

**US-03 · BGM 音量滑块实时生效**
作为玩家，我希望拖动设置面板中已有的 BGM 音量滑块时，音量立即变化，以便不需要刷新页面才生效。

- 验收：滑块从 50 拖到 0，BGM 立即无声；拖到 100，立即最响
- 验收：`bgmVolume === 0` 等效静音（暂停或设置 volume = 0，两种均可接受）

**US-04 · 刷新后音量状态保持**
作为玩家，我希望我调节过的音量在刷新页面后仍然有效，以便不需要每次进来重新调节。

- 验收：调节滑块 → 刷新 → 首次交互后 BGM 以调节后的音量播出
- 注：读取路径已存在（`balatro.settings.bgmVolume`，第 1 轮已写 localStorage），本轮只需接到播放逻辑

### P1 · 体验加分，强烈建议做

**US-05 · 场景化 BGM 切换**
作为玩家，我希望在对局中、进商店、通关、失败时听到不同风格的背景音乐，以便音乐帮助我感知当前所处的游戏阶段。

- 验收：游戏状态机从 `playing` → `shop` 时，旧曲淡出（约 0.5s），新曲淡入
- 验收：`won` / `lost` 状态各有独立曲目或与 `shop` 共用一首均可接受（见 §9 开放问题）
- 验收：BGM 切换不抛出 JS 错误，不出现声音叠加（两首同时播）

**US-06 · 切换 tab 自动暂停**
作为玩家，我希望切换到其他浏览器标签页时，BGM 自动暂停；切回来时继续播，以便不打扰我在其他页面的工作。

- 验收：监听 `document.visibilitychange`，`hidden` 时暂停，`visible` 时继续（如果之前在播的话）

### P2 · 可选，二期或学员自行扩展

- 曲目淡入淡出时长可在设置面板调节
- 多首曲目随机轮播（对局阶段有 2-3 首随机切换）
- 播放进度持久化（刷新后从上次断点继续）

---

## §5 核心流程

### 流程 A · 首次访问 → BGM 启动

```
打开页面（BGM 未播放）
    │
    ▼
游戏画面渲染完成，BGM 处于「待激活」状态
    │
    ▼
用户首次产生交互（点击任意按钮 / 按键）
    │
    ├── Audio Context 解锁（浏览器 autoplay 政策满足）
    │
    ▼
根据当前游戏状态选择对应曲目
    │
    ▼
BGM 以当前 bgmVolume 设定的音量淡入（0.5s）
    │
    ▼
进入循环播放
```

关键约束：「待激活」状态下，`play()` 调用必须推迟到首次用户交互后，不能在 `onMounted` 里直接调用。

### 流程 B · 游戏状态转场 → BGM 切换

```
当前状态：playing（对局 BGM 循环中）
    │
    ▼
出牌 → 通过盲注 → store.phase 变为 'shop'
    │
    ▼
AudioManager.switchTo('shop')
    ├── 旧曲目：开始淡出（0.5s），淡出完成后 pause + reset
    └── 新曲目：延迟 0.2s 后淡入（0.5s），开始循环
    │
    ▼
商店 BGM 循环播放
    │
    ▼
用户购买/跳过 → store.phase 变为 'playing'（下一关）
    │
    ▼
AudioManager.switchTo('playing')
    └── 重复上述淡出/淡入逻辑
```

won / lost 的切换逻辑相同，只是目标曲目不同。

---

## §6 数据与状态

### 已有（第 1 轮建立，本轮直接读取）

| Key | 存储位置 | 类型 | 说明 |
|-----|---------|------|------|
| `balatro.settings.bgmVolume` | localStorage | number 0-100 | BGM 音量，默认 50 |
| `balatro.settings.sfxVolume` | localStorage | number 0-100 | SFX 音量（本轮不用） |

### 新增运行时状态（不持久化到 localStorage）

| 状态 | 说明 |
|------|------|
| `audioUnlocked` | boolean，首次用户交互后设为 true，触发 BGM 播放 |
| `currentTrack` | 字符串，标识当前播放的曲目（playing / shop / won / lost） |
| `isFading` | boolean，淡出过渡期间锁定，防止重复触发切换 |

### 明确不持久化的内容

- 当前播放进度（每次刷新从头开始，简化实现）
- 当前播放曲目（刷新后根据游戏状态重新决定）
- `audioUnlocked` 状态（每次刷新必须重新等待用户交互，符合浏览器规范）

### 静音判定

`bgmVolume === 0` 视为静音。实现上可选择两种方式（由工程师决定）：

- 方案 A：音量设为 0.0 但继续播放（切换音量时更流畅）
- 方案 B：`bgmVolume === 0` 直接 pause（省资源）

---

## §7 不做什么

| 排除项 | 原因 |
|--------|------|
| SFX 音效（出牌、弃牌、按钮点击、Joker 触发音） | 原 PRD §7 已明确：SFX 留到后续轮次，本轮只做 BGM |
| 状态转场音效（如通关 jingle 短音） | 属于 SFX 范畴，不在本轮范围 |
| 用户上传自定义 BGM | 增加文件处理复杂度，教学场景无必要 |
| 音频可视化 / 频谱动画 | Canvas 工作量独立，与 BGM 接线无关 |
| 多轨叠加 / 音频混音 | 超出教学目标，Howler 多 Howl 实例可实现但本轮不需要 |
| 提供完整 mp3 资产文件 | PRD 提供搜索关键词，学员自行下载放入 `public/audio/`；仓库不提交二进制音频文件 |
| 移动端原生 App 适配 | 第 5 轮 Tauri 打包时再处理；Web 端 iOS Safari 问题见 §9 开放问题 |
| 播放进度持久化 | 没有明显用户价值，增加实现复杂度 |

---

## §8 成功标准

上线后，以下全部满足视为成功：

1. **全程不断流**：从首次交互到通关或失败，BGM 连续播放，无无缘故静音超过 0.5 秒
2. **音量实时联动**：拖动 BGM 滑块，音量在 100ms 内响应，无延迟感
3. **autoplay 零报错**：Chrome / Firefox / Safari 控制台无 `NotAllowedError: play() failed` 报错
4. **刷新后音量保持**：关闭页面重新打开，音量恢复到上次设定值（误差 ±1）
5. **场景切换无叠声**：playing → shop 等转场时，不出现两首曲目同时播放超过 0.1 秒
6. **tab 切换暂停**：切到其他 tab，BGM 停；切回来，BGM 在之前停的地方继续

---

## §9 开放问题

以下问题需要在实施前或实施中做决策，产品侧暂不锁定：

**Q1 · 音频文件总大小预算**
建议控制在 5MB 以内（4 首曲目总和），避免首屏加载卡顿。若学员选择的曲目较大，应使用 Howler 的 `preload: false` + 按需加载，而非一次性全部预加载。工程师决定加载策略。

**Q2 · won / lost 是否各需独立曲目**
目前规划 4 个状态对应 4 首曲目（playing / shop / won / lost）。若寻找合适的免费曲目较难，可以：won 和 lost 共用一首中性结局 BGM，通过音量/速度变化区分情绪。由学员/工程师根据找到的素材决定。

**Q3 · iOS Safari 的 autoplay 特殊处理**
iOS 14 以下版本 `pointerdown` 的触发时机与 Audio Context 解锁时序存在兼容性问题。如果目标用户包含 iOS 用户，需要额外测试并可能需要增加一个明显的「点击播放音乐」按钮作为兜底。第 3 轮的目标平台以桌面 Chrome / Firefox 为主，iOS 问题可以推迟到第 5 轮（Tauri 移动端）处理。

**Q4 · 是否在仓库提供一个默认兜底 mp3**
如果提供一首极小体积（< 500KB）的默认 lo-fi 曲目放在 `public/audio/default.mp3`，可以让学员在找到满意素材前先看到功能跑通。但这需要确认版权许可（必须是 CC0）。建议提供，但不阻塞 PRD 锁定。

---

## §10 推荐音频资源

学员需要自行下载音频文件，放入 `balatro/public/audio/` 目录。以下关键词可直接粘贴到 Pixabay 或 Freesound 搜索框。

### 对局阶段（playing）· 紧张感循环

**推荐曲风**：爵士 lo-fi + 轻电子，有节奏感但不焦虑，适合思考决策。参考 Balatro 原作风格。

| 平台 | 搜索关键词 |
|------|-----------|
| Pixabay | `lofi jazz loop` / `card game background music` / `chill jazz instrumental` |
| Freesound | `lofi jazz loop seamless` / `jazz background game` |
| 中文关键词参考 | 「轻爵士循环」「lo-fi 背景音乐」「扑克游戏背景」 |

**时长建议**：90 秒 - 3 分钟，必须是无缝循环（loop-friendly，即开头结尾音调和节拍能接上）。

### 商店阶段（shop）· 轻松购物感

**推荐曲风**：轻快 8-bit chiptune 或 ambient，比对局 BGM 节奏感更弱、更悠闲。

| 平台 | 搜索关键词 |
|------|-----------|
| Pixabay | `chiptune shop` / `8bit cheerful loop` / `retro game shop music` |
| Freesound | `chiptune loop relaxed` / `8 bit ambient loop` |
| 中文关键词参考 | 「8-bit 商店音乐」「复古游戏悠闲」「像素风背景乐」 |

**时长建议**：60 - 120 秒循环。

### 通关（won）· 欢快胜利感

**推荐曲风**：明快、上扬，有欢庆感，但不需要是 jingle（因为要循环，结局画面可能停留较长）。

| 平台 | 搜索关键词 |
|------|-----------|
| Pixabay | `victory music loop` / `upbeat retro game win` / `happy chiptune loop` |
| Freesound | `victory fanfare loop` / `win screen music` |
| 中文关键词参考 | 「胜利背景循环」「欢快 8-bit」 |

**时长建议**：60 - 90 秒循环。

### 失败（lost）· 低沉结局感

**推荐曲风**：稍显沉郁但不过分压抑（教学游戏），慢节奏 lo-fi 或轻 ambient。

| 平台 | 搜索关键词 |
|------|-----------|
| Pixabay | `game over music loop` / `sad lofi loop` / `melancholic ambient game` |
| Freesound | `game over ambient` / `sad loop background` |
| 中文关键词参考 | 「失败背景循环」「低沉 lo-fi」「忧郁氛围乐」 |

**时长建议**：60 - 120 秒循环。

### License 注意事项

- **Pixabay**：音乐内容默认采用 Pixabay License（类 CC0），商用免费、无需署名。但 2023 年后部分音乐作者采用更严格条款，**下载前请查看每首曲目的 License 标签**。
- **Freesound**：每首曲目 License 独立，常见有 CC0（最宽松）、CC BY（需署名）、CC BY-NC（不可商用）。教学用途建议优先选 **CC0**，其次 CC BY。
- 推荐优先从 Pixabay 搜索，找不到满意曲目再去 Freesound。

---

## §11 技术实现提示

> 本节供后续 UI Designer 和 Fullstack Engineer 参考，不是 PRD 正文。

- **音频库**：推荐 Howler.js（`npm install howler`），原 PRD §7 提到的方案；也可用原生 `HTMLAudioElement`，API 更简单但淡入淡出需手动实现。
- **文件位置**：音频文件放 `balatro/public/audio/` 目录，Vite 会原样输出到 `dist/`，路径写 `/audio/xxx.mp3`。
- **音量映射**：UI 滑块 0-100 → Howler `sound.volume(bgmVolume / 100)`；HTMLAudioElement 同理 `audio.volume = bgmVolume / 100`。
- **autoplay unlock 核心逻辑**：在 `App.vue` 的 `onMounted` 里注册一次性监听器 `document.addEventListener('pointerdown', unlockAudio, { once: true })`，`unlockAudio` 内部调用 `AudioManager.init()` 并触发首次 `.play()`。
- **AudioManager 建议**：封装成独立的 `src/audioManager.js` 单例，导出 `init()` / `switchTo(scene)` / `setVolume(v)` / `pause()` / `resume()` 五个接口，方便后续轮次（第 3 轮 SFX、第 6 轮 LLM 配乐）直接扩展。
- **淡入淡出**：Howler 提供 `fade(from, to, duration)` 方法，直接用；HTMLAudioElement 需要 `setInterval` 手动渐变。
- **tab 可见性**：`document.addEventListener('visibilitychange', ...)` 监听，`document.hidden` 为 true 时调 `AudioManager.pause()`，反之调 `AudioManager.resume()`。

---

*文档结束 · PRD-小丑牌全局BGM · v1.0 · 2026-05-29*
