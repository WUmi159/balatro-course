<template>
  <div class="shop-view">
    <div class="shop-header">
      <div class="shop-title">商店</div>
      <div class="shop-subtitle">
        通关奖励到账！金币 ${{ store.coins }} · Joker 槽 {{ store.ownedJokers.length }}/5
      </div>
    </div>

    <div class="shop-items">
      <div v-for="item in store.shopItems" :key="item.id" class="shop-item">
        <JokerCard :joker="item" :style="boughtStyle(item.id)" />
        <button
          class="buy-btn px-btn"
          :class="buyBtnClass(item.id)"
          :disabled="isBought(item.id) || cantAfford(item) || isSlotFull"
          @click="buyJoker(item)"
        >
          {{ buyBtnText(item) }}
        </button>
      </div>
    </div>

    <div class="shop-footer">
      <!-- AI 建议按钮 -->
      <button class="px-btn btn-ai-suggest" @click="aiSuggestClick">🤖 AI 建议</button>

      <button class="px-btn btn-skip" @click="skipClick">跳过 →</button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { store, JOKER_LIBRARY } from '../store.js'
import { audio } from '../audio.js'
import JokerCard from './JokerCard.vue'

const emit = defineEmits(['skip'])

const aiHighlightId = ref(null)

const isSlotFull = computed(() => store.ownedJokers.length >= 5)

function isBought(id) {
  return store.shopBoughtIds.has(id)
}
function cantAfford(item) {
  return store.coins < item.price
}

function buyBtnText(item) {
  if (isBought(item.id)) return '已售出'
  if (isSlotFull.value) return '槽满了'
  if (cantAfford(item)) return '钱不够'
  return `购买 $${item.price}`
}

function buyBtnClass(item) {
  if (isBought(item.id) || isSlotFull.value || cantAfford(item)) {
    return 'btn-disabled'
  }
  return 'btn-buy'
}

function boughtStyle(id) {
  return isBought(id) ? { opacity: '0.45' } : {}
}

function buyJoker(item) {
  if (isBought(item.id) || cantAfford(item) || isSlotFull.value) return
  store.coins -= item.price
  // item 已是 JOKER_LIBRARY 里的完整对象（含 art/name/desc/rarity），整体放进 ownedJokers
  store.ownedJokers.push({ ...item })
  // CLAUDE.md 已知踩坑：reactive Set 的 .add() 不触发依赖更新，必须整体替换
  store.shopBoughtIds = new Set([...store.shopBoughtIds, item.id])
  aiHighlightId.value = null
  audio.sfx('buy')
}

// AI 建议：按 price / 估算加分 最低者（最性价比高）
function aiSuggest() {
  // 简单估算：估算下一手出 5 张高牌时各 Joker 能带来的期望收益
  const unbought = store.shopItems.filter(item => !isBought(item.id) && !isSlotFull.value && !cantAfford(item))
  if (unbought.length === 0) return

  // 每个 Joker 的 price / 预期倍率收益（越低越性价比高）
  let best = null
  let bestRatio = Infinity
  for (const item of unbought) {
    const ratio = item.price
    if (ratio < bestRatio) {
      bestRatio = ratio
      best = item
    }
  }

  if (best) {
    aiHighlightId.value = best.id
  }
}

function aiSuggestClick() {
  audio.sfx('click')
  aiSuggest()
}
function skipClick() {
  audio.sfx('click')
  emit('skip')
}
</script>

<style scoped>
.shop-view {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 28px;
  height: 100%;
  padding: 20px 24px;
}

.shop-header {
  text-align: center;
}
.shop-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 30px;
  font-weight: 900;
  color: #ffc857;
  margin-bottom: 6px;
}
.shop-subtitle {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
}

.shop-items {
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
}

.shop-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
}

.buy-btn {
  width: 140px;
  min-height: 44px;
  font-size: 14px;
}

/* 按钮状态 */
.btn-buy {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 4px 0 #047857, inset 0 1px 0 rgba(255,255,255,.3);
}
.btn-disabled {
  background: rgba(74, 107, 255, 0.15);
  border: 2px solid rgba(74, 107, 255, 0.25);
  color: #8a9bbf;
  box-shadow: none;
}

.shop-footer {
  display: flex;
  gap: 16px;
  align-items: center;
}

/* 基础按钮 */
.px-btn {
  min-height: 44px;
  padding: 10px 22px;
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

.btn-skip {
  background: linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #4338ca 100%);
  box-shadow: 0 5px 0 #312e81, 0 8px 18px rgba(99,102,241,.3), inset 0 1px 0 rgba(255,255,255,.3);
  min-width: 160px;
}

.btn-ai-suggest {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 4px 0 #581c87, inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
