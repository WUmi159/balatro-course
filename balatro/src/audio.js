// 兜底 8-bit BGM + SFX：用 Web Audio API 程序合成，不依赖任何外部音频文件
// 暴露 init / setBgmVolume / setSfxVolume / sfx(name) / pause / resume
// 音量由 store.settings.bgmVolume / sfxVolume 实时联动

let ctx = null
let bgmGain = null
let sfxGain = null
let masterCompressor = null
let loopTimer = null
let started = false
let unlockBound = false

// ===== BGM 循环旋律（C 大调五声音阶，4/4 拍） =====
const MELODY = [
  523.25, 659.25, 783.99, 659.25, 523.25, 440.00, 523.25, null,
  587.33, 698.46, 880.00, 698.46, 587.33, 493.88, 587.33, null,
  659.25, 783.99, 987.77, 783.99, 659.25, 523.25, 587.33, null,
  523.25, 659.25, 783.99, 659.25, 440.00, 523.25, 392.00, null,
]
const BASS = [
  130.81, null, null, null, 130.81, null, null, null,
  146.83, null, null, null, 146.83, null, null, null,
  164.81, null, null, null, 164.81, null, null, null,
  130.81, null, null, null, 196.00, null, null, null,
]
const STEP = 0.25
const LOOP_SECONDS = MELODY.length * STEP

function ensureCtx() {
  if (ctx) return ctx
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return null
  ctx = new AC()

  // 压缩器避免削波
  masterCompressor = ctx.createDynamicsCompressor()
  masterCompressor.threshold.value = -10
  masterCompressor.knee.value = 20
  masterCompressor.ratio.value = 4
  masterCompressor.attack.value = 0.003
  masterCompressor.release.value = 0.1
  masterCompressor.connect(ctx.destination)

  // 独立的 BGM / SFX 总线
  bgmGain = ctx.createGain()
  bgmGain.gain.value = 0
  bgmGain.connect(masterCompressor)

  sfxGain = ctx.createGain()
  sfxGain.gain.value = 0
  sfxGain.connect(masterCompressor)

  return ctx
}

// ===== 通用音符调度（往 BGM 总线发） =====
function scheduleBgmNote(freq, when, duration, type = 'square', vol = 0.18) {
  if (!freq) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(vol, when + 0.01)
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.95)
  osc.connect(g).connect(bgmGain)
  osc.start(when)
  osc.stop(when + duration)
}

function scheduleOneLoop(startTime) {
  for (let i = 0; i < MELODY.length; i++) {
    const t = startTime + i * STEP
    scheduleBgmNote(MELODY[i], t, STEP * 0.9, 'square', 0.14)
    scheduleBgmNote(BASS[i],   t, STEP * 0.9, 'triangle', 0.22)
  }
}

function startLoop() {
  if (!ctx || started) return
  started = true
  const t0 = ctx.currentTime + 0.05
  scheduleOneLoop(t0)
  loopTimer = setInterval(() => {
    if (!ctx) return
    const next = ctx.currentTime + 0.2
    scheduleOneLoop(next)
  }, (LOOP_SECONDS - 0.1) * 1000)
}

// ===== SFX 调度（往 SFX 总线发） =====
function sfxNote(freq, when, duration, type = 'square', vol = 0.3, sweepTo = null) {
  if (!ctx || !freq) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, when)
  if (sweepTo) {
    osc.frequency.exponentialRampToValueAtTime(sweepTo, when + duration)
  }
  g.gain.setValueAtTime(0.0001, when)
  g.gain.exponentialRampToValueAtTime(vol, when + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.98)
  osc.connect(g).connect(sfxGain)
  osc.start(when)
  osc.stop(when + duration + 0.02)
}

// SFX 配方：每个事件一段调度
const SFX_RECIPES = {
  // 选/取消选牌：短促 click
  cardSelect(t) {
    sfxNote(880, t, 0.06, 'square', 0.18)
  },
  cardDeselect(t) {
    sfxNote(660, t, 0.06, 'square', 0.15)
  },
  // 出牌：上行嗖
  play(t) {
    sfxNote(440, t, 0.25, 'sawtooth', 0.22, 1320)
  },
  // 弃牌：下行嗖
  discard(t) {
    sfxNote(880, t, 0.22, 'sawtooth', 0.20, 220)
  },
  // 牌型确认：暖音琶音 C-E-G
  handType(t) {
    sfxNote(523.25, t,        0.10, 'triangle', 0.22)
    sfxNote(659.25, t + 0.08, 0.10, 'triangle', 0.22)
    sfxNote(783.99, t + 0.16, 0.14, 'triangle', 0.24)
  },
  // 单张牌"叮"
  chipTick(t) {
    sfxNote(1320, t, 0.08, 'square', 0.16)
    sfxNote(1980, t, 0.08, 'sine',   0.10)
  },
  // Joker 触发：金光叮
  jokerTrigger(t) {
    sfxNote(987.77, t,        0.12, 'triangle', 0.28)
    sfxNote(1318.5, t + 0.05, 0.18, 'sine',     0.22)
  },
  // 计分爆出：上扬胜利和弦
  scoreBurst(t) {
    sfxNote(523.25, t,        0.32, 'square',   0.20)
    sfxNote(659.25, t,        0.32, 'triangle', 0.18)
    sfxNote(783.99, t + 0.08, 0.30, 'square',   0.18)
    sfxNote(1046.5, t + 0.16, 0.32, 'triangle', 0.20)
  },
  // 通关：4 音上行
  blindClear(t) {
    sfxNote(523.25, t,        0.16, 'square', 0.24)
    sfxNote(659.25, t + 0.12, 0.16, 'square', 0.24)
    sfxNote(783.99, t + 0.24, 0.16, 'square', 0.24)
    sfxNote(1046.5, t + 0.36, 0.30, 'square', 0.28)
  },
  // 失败：2 音下行
  lost(t) {
    sfxNote(440, t,        0.30, 'sawtooth', 0.26)
    sfxNote(220, t + 0.28, 0.50, 'sawtooth', 0.28)
  },
  // 整局通关：长升旋律
  gameWon(t) {
    sfxNote(523.25, t,        0.18, 'square', 0.24)
    sfxNote(659.25, t + 0.14, 0.18, 'square', 0.24)
    sfxNote(783.99, t + 0.28, 0.18, 'square', 0.24)
    sfxNote(1046.5, t + 0.42, 0.18, 'square', 0.28)
    sfxNote(1318.5, t + 0.56, 0.40, 'triangle', 0.30)
  },
  // 商店购买：金币叮当
  buy(t) {
    sfxNote(1568, t,        0.10, 'triangle', 0.26)
    sfxNote(2093, t + 0.08, 0.14, 'sine',     0.22)
  },
  // 进商店：门铃
  enterShop(t) {
    sfxNote(659.25, t,        0.20, 'triangle', 0.22)
    sfxNote(523.25, t + 0.16, 0.30, 'triangle', 0.22)
  },
  // 按钮 click
  click(t) {
    sfxNote(1200, t, 0.04, 'square', 0.14)
  },
}

// ===== 音量映射 =====
function mapVolume(v, peak = 0.6) {
  const clamped = Math.max(0, Math.min(100, Number(v) || 0))
  return (clamped / 100) * peak
}

function applyBgmVolume(v) {
  if (!ctx || !bgmGain) return
  bgmGain.gain.setTargetAtTime(mapVolume(v, 0.6), ctx.currentTime, 0.08)
}

function applySfxVolume(v) {
  if (!ctx || !sfxGain) return
  // SFX 不做平滑，直接设置（避免每次 click 都 0.08 秒爬升导致前几响听不到）
  sfxGain.gain.value = mapVolume(v, 0.8)
}

// ===== autoplay unlock =====
function bindUnlockOnce(initialBgm, initialSfx) {
  if (unlockBound) return
  unlockBound = true
  const unlock = async () => {
    ensureCtx()
    if (!ctx) return
    try { await ctx.resume() } catch (_) {}
    applyBgmVolume(initialBgm)
    applySfxVolume(initialSfx)
    startLoop()
    window.removeEventListener('pointerdown', unlock)
    window.removeEventListener('keydown', unlock)
    window.removeEventListener('touchstart', unlock)
  }
  window.addEventListener('pointerdown', unlock, { once: false })
  window.addEventListener('keydown', unlock, { once: false })
  window.addEventListener('touchstart', unlock, { once: false })
}

function bindVisibility() {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) {
      ctx.suspend().catch(() => {})
    } else {
      ctx.resume().catch(() => {})
    }
  })
}

export const audio = {
  init(initialBgm = 50, initialSfx = 70) {
    ensureCtx()
    bindUnlockOnce(initialBgm, initialSfx)
    bindVisibility()
  },
  setBgmVolume(v) {
    applyBgmVolume(v)
  },
  setSfxVolume(v) {
    applySfxVolume(v)
  },
  // 触发音效；name 为 SFX_RECIPES 中的 key
  sfx(name, delaySec = 0) {
    if (!ctx) return
    const recipe = SFX_RECIPES[name]
    if (!recipe) return
    try {
      recipe(ctx.currentTime + delaySec)
    } catch (_) {}
  },
  pause() {
    if (ctx) ctx.suspend().catch(() => {})
  },
  resume() {
    if (ctx) ctx.resume().catch(() => {})
  },
}

// 兼容旧 API（如果有地方还在调 setVolume）
audio.setVolume = audio.setBgmVolume
