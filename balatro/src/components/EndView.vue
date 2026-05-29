<template>
  <div class="end-view">
    <div class="end-card">
      <div class="end-title" :class="isWon ? 'won' : 'lost'">
        {{ isWon ? '🎉 通关全部' : '💀 失败' }}
      </div>
      <div class="end-subtitle">
        {{ isWon ? '恭喜你通过了全部 3 个盲注！' : `卡在第 ${store.currentBlindIndex + 1}/3 关` }}
      </div>
      <div class="end-stats">
        <div class="stat-row">
          <span class="stat-label">最终金币</span>
          <span class="stat-val vt323">${{ store.coins }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">持有的 Joker</span>
          <div class="joker-list">
            <span v-if="store.ownedJokers.length === 0" class="no-joker">（无）</span>
            <div v-for="j in ownedJokerDefs" :key="j.id" class="joker-badge">
              {{ j.art }} {{ j.name }}
            </div>
          </div>
        </div>
      </div>
      <button class="px-btn btn-red" @click="restartClick">重新开始</button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { store, JOKER_LIBRARY } from '../store.js'
import { audio } from '../audio.js'

defineProps({ isWon: Boolean })
const emit = defineEmits(['restart'])

const ownedJokerDefs = computed(() =>
  store.ownedJokers.map(j => JOKER_LIBRARY.find(x => x.id === j.id)).filter(Boolean)
)

function restartClick() {
  audio.sfx('click')
  emit('restart')
}
</script>

<style scoped>
.end-view {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.end-card {
  background: linear-gradient(180deg, #1e3068 0%, #0a1438 100%);
  border: 2px solid rgba(74, 107, 255, 0.5);
  border-radius: 18px;
  padding: 32px 40px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-shadow: 0 16px 40px rgba(0,0,0,.6);
  min-width: 360px;
}

.end-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 32px;
  font-weight: 900;
  text-align: center;
}
.end-title.won  { color: #ffc857; }
.end-title.lost { color: #ef4444; }

.end-subtitle {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
  text-align: center;
}

.end-stats {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}
.stat-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}
.stat-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  color: #8a9bbf;
  min-width: 80px;
  flex-shrink: 0;
}
.stat-val {
  font-size: 28px;
  color: #ffc857;
  line-height: 1;
}
.vt323 { font-family: 'VT323', monospace; }

.joker-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.no-joker {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  color: #8a9bbf;
}
.joker-badge {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #c9d2e8;
  background: rgba(74, 107, 255, 0.15);
  border: 1px solid rgba(74, 107, 255, 0.35);
  border-radius: 6px;
  padding: 4px 10px;
}

/* 按钮 */
.px-btn {
  min-height: 52px;
  padding: 12px 32px;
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
.px-btn:hover { transform: translateY(-2px); filter: brightness(1.1) saturate(1.15); }
.px-btn:active { transform: translateY(2px); filter: brightness(0.92); }

.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
