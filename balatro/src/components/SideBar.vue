<template>
  <aside class="sidebar">
    <!-- Logo -->
    <div class="sb-logo">🃏 小丑牌</div>

    <!-- 盲注大面板 -->
    <div class="sb-panel blind-panel">
      <div class="sb-label">盲注 {{ store.currentBlindIndex + 1 }}/3</div>
      <div class="blind-info">
        <span class="blind-icon">{{ blind.icon }}</span>
        <span class="blind-name">{{ blind.name }}</span>
      </div>
      <div class="inset-box">
        <div class="inset-label">目标分</div>
        <div class="inset-score vt323">{{ blind.target }}</div>
        <div class="inset-reward">通关奖励 +${{ rewardAmount }}</div>
      </div>
    </div>

    <!-- Round Score -->
    <div class="sb-panel score-panel">
      <div class="sb-label">当前分</div>
      <div class="round-score vt323">{{ displayScore }}</div>
      <div class="progress-bar-wrap">
        <div class="progress-bar-fill" :style="{ width: progressPct + '%' }"></div>
      </div>
    </div>

    <!-- HAND 计分块 -->
    <div class="sb-panel hand-panel">
      <div class="hand-type-name" :class="{ empty: !store.currentHandType }">
        {{ store.currentHandType || '— 选牌出牌 —' }}
      </div>
      <div class="score-row">
        <div class="chips-block">
          <span class="score-val pixel">{{ store.currentChips }}</span>
          <span class="score-unit">筹码</span>
        </div>
        <span class="score-x pixel">×</span>
        <div class="mult-block">
          <span class="score-val pixel">{{ store.currentMult }}</span>
          <span class="score-unit">倍率</span>
        </div>
      </div>
    </div>

    <!-- Hands / Discards -->
    <div class="sb-panel hands-row">
      <div class="hand-block">
        <div class="hand-label">剩余手数</div>
        <div class="hand-val green vt323">{{ store.handsLeft }}</div>
      </div>
      <div class="hand-block">
        <div class="hand-label">剩余弃牌</div>
        <div class="hand-val red vt323">{{ store.discardsLeft }}</div>
      </div>
    </div>

    <!-- 金币 -->
    <div class="sb-panel money-panel">
      <div class="sb-label">金币</div>
      <div class="money-display">
        <span class="money-sign pixel">$</span>
        <span class="money-val vt323">{{ store.coins }}</span>
      </div>
    </div>

    <!-- Ante 进度 -->
    <div class="sb-ante">
      <span class="ante-gold">底注 {{ store.currentBlindIndex + 1 }}/3</span>
      <span class="ante-sep">·</span>
      <span class="ante-blue">回合 {{ store.currentBlindIndex + 1 }}</span>
    </div>

    <!-- 重新开始 -->
    <button class="px-btn btn-red restart-btn" @click="restartClick">重新开始</button>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { store, BLINDS } from '../store.js'
import { audio } from '../audio.js'

const emit = defineEmits(['restart'])

function restartClick() {
  audio.sfx('click')
  emit('restart')
}

const blind = computed(() => BLINDS[store.currentBlindIndex])

const rewardAmount = computed(() => {
  return blind.value.reward + store.handsLeft
})

const progressPct = computed(() => {
  const pct = (store.blindScore / blind.value.target) * 100
  return Math.min(pct, 100)
})

// displayScore 只展示整数
const displayScore = computed(() => Math.floor(store.blindScore))
</script>

<style scoped>
.sidebar {
  width: min(28vw, 480px);
  min-width: 280px;
  height: 100vh;
  background: linear-gradient(180deg, #1a2a5a, #111e44);
  border-right: 2px solid rgba(74, 107, 255, 0.4);
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 10px 10px 10px;
  overflow: hidden;
  flex-shrink: 0;
}

.sb-logo {
  font-family: 'Press Start 2P', 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 16px;
  color: #ffc857;
  text-shadow: 2px 2px 0 #000;
  text-align: center;
  padding: 6px 0;
  flex-shrink: 0;
}

.sb-panel {
  background: linear-gradient(180deg, #1e3068, #152050);
  border: 2px solid rgba(74, 107, 255, 0.5);
  border-radius: 10px;
  padding: 8px 10px;
  flex-shrink: 0;
}

.sb-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  font-weight: 600;
  color: #8a9bbf;
  letter-spacing: 0.5px;
  margin-bottom: 4px;
}

/* 盲注面板 */
.blind-panel {}
.blind-info {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.blind-icon { font-size: 20px; }
.blind-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 16px;
  font-weight: 800;
  color: #fff;
}
.inset-box {
  background: #050818;
  border-radius: 8px;
  padding: 6px;
  border: 1px solid rgba(74, 107, 255, 0.3);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}
.inset-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  color: #8a9bbf;
}
.inset-score {
  font-size: 28px;
  color: #ffc857;
  line-height: 1;
}
.inset-reward {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  font-weight: 700;
  color: #ffc857;
}

/* Round Score */
.score-panel {}
.round-score {
  font-size: 44px;
  color: #4dd6ff;
  line-height: 1;
  text-align: center;
}
.progress-bar-wrap {
  margin-top: 6px;
  height: 8px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.4);
  border: 1px solid rgba(74, 107, 255, 0.3);
  overflow: hidden;
}
.progress-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #4dd6ff, #2196f3);
  border-radius: 4px;
  transition: width 0.3s ease;
}

/* HAND 计分块 */
.hand-panel {}
.hand-type-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #4dd6ff;
  text-align: center;
  margin-bottom: 6px;
  min-height: 20px;
}
.hand-type-name.empty {
  color: #8a9bbf;
  font-weight: 600;
}
.score-row {
  display: flex;
  align-items: center;
  gap: 6px;
}
.chips-block {
  flex: 1;
  background: linear-gradient(135deg, #4dd6ff, #2196f3);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.3), 0 4px 0 #0d4a80, 0 6px 16px rgba(33,150,243,.35);
  border: 2px solid #1a7bd4;
}
.mult-block {
  flex: 1;
  background: linear-gradient(135deg, #ff8844, #ff3344);
  border-radius: 10px;
  padding: 10px 6px 6px;
  display: flex;
  flex-direction: column;
  align-items: center;
  box-shadow: inset 0 1px 0 rgba(255,255,255,.25), 0 4px 0 #8b1a1a, 0 6px 16px rgba(255,51,68,.35);
  border: 2px solid #cc2233;
}
.score-val {
  font-size: 28px;
  font-weight: 900;
  color: rgba(0, 5, 20, 0.9);
  line-height: 1;
}
.score-unit {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 10px;
  color: rgba(0, 0, 0, 0.55);
  margin-top: 3px;
}
.score-x {
  font-size: 16px;
  color: #c9d2e8;
  flex-shrink: 0;
}

/* Hands / Discards */
.hands-row {
  display: flex;
  gap: 6px;
  padding: 6px 10px;
}
.hand-block {
  flex: 1;
  text-align: center;
}
.hand-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  color: #8a9bbf;
  margin-bottom: 2px;
}
.hand-val {
  font-size: 36px;
  line-height: 1;
}
.hand-val.green { color: #62d18b; }
.hand-val.red   { color: #ff5544; }

/* 金币 */
.money-panel {}
.money-display {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 4px;
  background: #050818;
  border-radius: 8px;
  padding: 8px 10px;
  border: 1px solid rgba(74, 107, 255, 0.3);
  margin-top: 4px;
}
.money-sign {
  font-size: 16px;
  color: #ffc857;
}
.money-val {
  font-size: 44px;
  color: #ffb030;
  line-height: 1;
}

/* Ante */
.sb-ante {
  text-align: center;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  color: #8a9bbf;
}
.ante-gold { color: #ffc857; }
.ante-sep  { margin: 0 6px; color: #8a9bbf; }
.ante-blue { color: #4dd6ff; }

/* 重新开始按钮 */
.restart-btn {
  width: 100%;
  margin-top: auto;
  flex-shrink: 0;
}

/* 通用字体 */
.pixel  { font-family: 'Press Start 2P', monospace; }
.vt323  { font-family: 'VT323', monospace; }

/* 按钮基础 */
.px-btn {
  min-height: 44px;
  padding: 10px 20px;
  border-radius: 12px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 1px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  transition: all 0.15s ease;
  cursor: pointer;
  color: #fff;
}
.px-btn:hover:not([disabled]) { transform: translateY(-2px); filter: brightness(1.1) saturate(1.15); }
.px-btn:active:not([disabled]) { transform: translateY(2px); filter: brightness(0.92); }
.px-btn[disabled] { opacity: 0.45; cursor: not-allowed; filter: grayscale(0.3); }

.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
