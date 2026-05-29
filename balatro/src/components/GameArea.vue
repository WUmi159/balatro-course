<template>
  <div class="game-area">
    <!-- ===== 段 1：Joker 槽 ===== -->
    <div class="joker-section">
      <div class="section-title pixel">JOKERS · {{ store.ownedJokers.length }}/5</div>
      <div class="joker-row">
        <div v-for="(joker, idx) in jokerSlots" :key="idx" class="joker-slot-wrap">
          <JokerCard
            v-if="joker"
            :joker="joker"
            :isTriggered="triggeredJokerIdsArray.includes(joker.id)"
            :ref="setJokerRef(idx)"
          />
          <div v-else class="joker-empty-slot">
            <span class="empty-plus">+</span>
            <span class="empty-text">空槽</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 段 2：出牌区 ===== -->
    <div class="play-section" ref="playSectionRef">
      <div class="play-section-header">
        <span class="section-label-sm">出牌区</span>
        <span v-if="store.playedCards.length > 0" class="play-hand-type">{{ store.currentHandType }}</span>
      </div>

      <!-- 出牌区内容 -->
      <div class="played-cards-area" ref="playedAreaRef">
        <!-- 已出的牌 -->
        <template v-if="store.playedCards.length > 0">
          <div
            v-for="(card, idx) in store.playedCards"
            :key="card.id"
            class="played-card-wrap"
            :class="{ 'highlight-play': highlightedPlayIdx === idx }"
          >
            <PokerCard :card="card" :highlightActive="highlightedPlayIdx === idx" />
          </div>
        </template>

        <!-- 空态：公式预览或提示 -->
        <template v-else-if="!store.isAnimating">
          <div v-if="store.settings.showFormulaPreview && previewScore.score > 0" class="formula-preview">
            <span class="preview-hand-type">{{ previewScore.handType }}</span>
            <div class="preview-formula">
              <span class="preview-chips">{{ previewScore.chips }}</span>
              <span class="preview-op">×</span>
              <span class="preview-mult">{{ previewScore.mult }}</span>
              <span class="preview-op">=</span>
              <span class="preview-score">{{ previewScore.score }}</span>
            </div>
          </div>
          <div v-else class="play-empty-hint">选择手牌组成牌型（1-5 张）</div>
        </template>
      </div>

      <!-- 大公式爆出 -->
      <Transition name="formula-pop">
        <div v-if="showFormulaBig" class="formula-big-overlay">
          <span class="fb-chips">{{ formulaChips }}</span>
          <span class="fb-x">×</span>
          <span class="fb-mult">{{ formulaMult }}</span>
          <span class="fb-eq">=</span>
          <span class="fb-score">{{ formulaScore }}</span>
        </div>
      </Transition>

      <!-- 牌堆：absolute 定位于出牌区右下角 -->
      <div class="deck-pile" ref="deckPileRef">
        <div class="deck-layer deck-back3" :style="deckLayerStyle"></div>
        <div class="deck-layer deck-back2" :style="deckLayerStyle"></div>
        <div class="deck-layer deck-back1" :style="deckLayerStyle"></div>
        <div class="deck-count vt323">{{ store.deck.length }}/52</div>
      </div>

      <!-- 飞字容器 -->
      <div class="fly-text-container" ref="flyTextContainer"></div>
    </div>

    <!-- ===== 段 3：手牌 + 操作 ===== -->
    <div class="hand-section">
      <div class="hand-header">
        <span class="hand-title">手牌</span>
        <span class="hand-count">已选 {{ store.selectedIds.size }} / 5 张</span>
      </div>

      <div class="hand-cards" ref="handCardsRef">
        <div
          v-for="card in store.handCards"
          :key="card.id"
          :ref="setHandCardRef(card.id)"
          class="hand-card-wrap"
        >
          <PokerCard
            :card="card"
            :selected="selectedIdsArray.includes(card.id)"
            @click="toggleSelect(card)"
          />
        </div>
      </div>

      <!-- 操作按钮行 -->
      <div class="action-row">
        <button
          class="px-btn btn-green play-btn"
          :disabled="store.selectedIds.size === 0 || store.isAnimating || store.handsLeft <= 0"
          @click="handlePlay"
        >出牌 ({{ store.selectedIds.size }})</button>

        <button
          class="px-btn btn-red discard-btn"
          :disabled="store.selectedIds.size === 0 || store.discardsLeft <= 0 || store.isAnimating"
          @click="handleDiscard"
        >弃牌 ({{ store.discardsLeft }})</button>

        <button class="px-btn btn-sort" @click="sortByRank">按点排序</button>
        <button class="px-btn btn-sort" @click="sortBySuit">按花排序</button>

        <!-- AI 出牌按钮 -->
        <button
          class="px-btn btn-ai"
          :class="{ thinking: store.aiThinking }"
          :disabled="store.isAnimating || store.aiThinking || store.handsLeft <= 0"
          @click="handleAiPlay"
        >
          {{ store.aiThinking ? '🤔 AI 思考中…' : '🤖 AI 出牌' }}
        </button>
      </div>
    </div>

    <!-- 飞牌动画（克隆到 body）：由 JS 控制 -->
  </div>
</template>

<script setup>
import { ref, computed, watch, nextTick, onMounted } from 'vue'
import { store, JOKER_LIBRARY, HAND_BASE, identifyHandType, cardValue, BLINDS } from '../store.js'
import { audio } from '../audio.js'
import PokerCard from './PokerCard.vue'
import JokerCard from './JokerCard.vue'
import cardBackUrl from '../assets/card-back.jpg'

const deckLayerStyle = { backgroundImage: `url(${cardBackUrl})` }

const emit = defineEmits(['enter-shop', 'game-won', 'game-lost'])

// ===== Refs =====
const playSectionRef = ref(null)
const playedAreaRef = ref(null)
const deckPileRef = ref(null)
const handCardsRef = ref(null)
const handCardEls = ref({})
const jokerRefs = ref({})
const flyTextContainer = ref(null)

// 工厂：为每张手牌返回稳定 ref setter
function setHandCardRef(cardId) {
  return (el) => {
    if (el) handCardEls.value[cardId] = el
    else delete handCardEls.value[cardId]
  }
}

// 工厂：为每个 Joker 槽返回稳定 ref setter（同样的 CLAUDE.md 已知踩坑）
function setJokerRef(idx) {
  return (el) => {
    if (el) jokerRefs.value[idx] = el.$el
    else delete jokerRefs.value[idx]
  }
}

// 把 selectedIds Set 暴露为数组（避免 Set 在模板里响应性问题）
const selectedIdsArray = computed(() => Array.from(store.selectedIds))
// 把 triggeredJokerIds Set 暴露为数组（同样原因）
const triggeredJokerIdsArray = computed(() => Array.from(triggeredJokerIds.value))

// ===== 动画状态 =====
const triggeredJokerIds = ref(new Set())
const highlightedPlayIdx = ref(-1)
const showFormulaBig = ref(false)
const formulaChips = ref(0)
const formulaMult = ref(0)
const formulaScore = ref(0)
// isAnimating 直接用 store.isAnimating（不再维护本地副本）

// ===== Joker 槽（5 个，填满空槽） =====
const jokerSlots = computed(() => {
  const slots = []
  for (let i = 0; i < 5; i++) {
    slots.push(store.ownedJokers[i] || null)
  }
  return slots
})

// ===== 公式预览 =====
const previewScore = computed(() => {
  const selectedCards = store.handCards.filter(c => store.selectedIds.has(c.id))
  if (selectedCards.length === 0) return { chips: 0, mult: 0, score: 0, handType: null }
  return store.simulateScore(selectedCards)
})

// ===== 动画速度 =====
function T(ms) {
  return Math.round(ms * store.animSpeedMultiplier)
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

// ===== 选牌 =====
function toggleSelect(card) {
  if (store.isAnimating) return
  const next = new Set(store.selectedIds)
  if (next.has(card.id)) {
    next.delete(card.id)
    audio.sfx('cardDeselect')
  } else {
    if (next.size >= 5) return
    next.add(card.id)
    audio.sfx('cardSelect')
  }
  store.selectedIds = next
}

// ===== 发牌动画：从牌堆飞入手牌槽 =====
async function dealCardsAnimation(newCards) {
  await nextTick()
  if (!deckPileRef.value) return

  const deckRect = deckPileRef.value.getBoundingClientRect()

  // 并行触发所有飞牌动画，错峰仅是出发延迟，不阻塞下一张
  for (let i = 0; i < newCards.length; i++) {
    const card = newCards[i]
    const startDelay = T(60) * i

    setTimeout(() => {
      const targetEl = handCardEls.value[card.id]
      if (!targetEl) return

      const targetRect = targetEl.getBoundingClientRect()

      const clone = document.createElement('div')
      clone.className = 'flying-card'
      clone.style.cssText = `
        position: fixed;
        width: 100px;
        height: 145px;
        background: #b91c1c url(${cardBackUrl}) center/cover no-repeat;
        border: 2px solid #1a0f24;
        border-radius: 10px;
        box-shadow: 0 3px 8px rgba(0,0,0,.5);
        z-index: 999;
        pointer-events: none;
        left: ${deckRect.left + deckRect.width / 2 - 50}px;
        top: ${deckRect.top + deckRect.height / 2 - 72}px;
        transition: left ${T(400)}ms ease, top ${T(400)}ms ease, opacity ${T(400)}ms ease;
        opacity: 0.9;
      `
      document.body.appendChild(clone)

      // 下一帧触发位移
      requestAnimationFrame(() => {
        clone.style.left = `${targetRect.left}px`
        clone.style.top = `${targetRect.top}px`
      })

      setTimeout(() => {
        clone.style.opacity = '0'
        setTimeout(() => clone.remove(), T(200))
      }, T(400))
    }, startDelay)
  }

  // 整体等待结束（让调用方知道动画完成）
  await sleep(T(60) * newCards.length + T(600))
}

// ===== 初始发牌 =====
async function initialDeal() {
  const newCards = store.deck.splice(0, 8)
  store.handCards = newCards
  await nextTick()
  await dealCardsAnimation(newCards)
}

// ===== 出牌处理 =====
async function handlePlay() {
  if (store.isAnimating || store.selectedIds.size === 0 || store.handsLeft <= 0) return

  store.isAnimating = true

  const selectedCards = store.handCards.filter(c => store.selectedIds.has(c.id))

  // SFX：出牌嗖音
  audio.sfx('play')

  // ===== 步骤 1：选中的牌飞向出牌区 =====
  await flySelectedCardsToPlayArea(selectedCards)

  // 移动牌从手牌到出牌区
  store.handCards = store.handCards.filter(c => !store.selectedIds.has(c.id))
  store.playedCards = [...selectedCards]
  store.selectedIds = new Set()

  // ===== 步骤 2：显示牌型 + 设置基础 chips/mult =====
  const handType = identifyHandType(selectedCards)
  store.currentHandType = handType
  const base = HAND_BASE[handType] || { chips: 5, mult: 1 }
  store.currentChips = base.chips
  store.currentMult = base.mult

  // SFX：牌型确认琶音
  audio.sfx('handType')

  await sleep(T(200))

  // ===== 步骤 3：逐张高亮 + chips 累加 + 飞字 =====
  let runningChips = base.chips
  for (let i = 0; i < selectedCards.length; i++) {
    highlightedPlayIdx.value = i
    const cv = cardValue(selectedCards[i].rank)
    runningChips += cv
    store.currentChips = runningChips

    // 飞字：蓝色 +N 飞向 chips 块
    spawnFlyText(`+${cv}`, 'fly-text-chip', i)
    // SFX：每张牌一声叮
    audio.sfx('chipTick')

    await sleep(T(150))
  }
  highlightedPlayIdx.value = -1

  // ===== 步骤 4：按顺序触发 Joker =====
  let finalChips = runningChips
  let finalMult = base.mult

  for (let j = 0; j < store.ownedJokers.length; j++) {
    const ownedJoker = store.ownedJokers[j]
    const jokerDef = JOKER_LIBRARY.find(x => x.id === ownedJoker.id)
    if (!jokerDef) continue

    // 模拟 Joker effect 并检查是否触发
    const ctxBefore = { chips: finalChips, mult: finalMult, playedCards: selectedCards, handType }
    const ctxAfter = { ...ctxBefore }
    jokerDef.effect(ctxAfter)

    if (ctxAfter.chips !== ctxBefore.chips || ctxAfter.mult !== ctxBefore.mult) {
      // Joker 被触发
      triggeredJokerIds.value = new Set([...triggeredJokerIds.value, ownedJoker.id])
      // SFX：金光叮
      audio.sfx('jokerTrigger')

      if (ctxAfter.mult !== ctxBefore.mult) {
        const multDiff = ctxAfter.mult / ctxBefore.mult
        // 乘法倍率飞字
        spawnFlyTextJoker(
          ctxAfter.mult === ctxBefore.mult * 4 ? `×4` : ctxAfter.mult === ctxBefore.mult * 10 ? `×10` : `+${ctxAfter.mult - ctxBefore.mult} Mult`,
          'fly-text-mult',
          j
        )
      } else if (ctxAfter.chips !== ctxBefore.chips) {
        spawnFlyTextJoker(`+${ctxAfter.chips - ctxBefore.chips}`, 'fly-text-chip', j)
      }

      finalChips = ctxAfter.chips
      finalMult = ctxAfter.mult
      store.currentMult = finalMult

      await sleep(T(800))

      // 恢复 Joker 高亮
      const newSet = new Set(triggeredJokerIds.value)
      newSet.delete(ownedJoker.id)
      triggeredJokerIds.value = newSet
    }
  }

  // ===== 步骤 5：中央弹出大公式 =====
  const finalScore = finalChips * finalMult
  formulaChips.value = finalChips
  formulaMult.value = finalMult
  formulaScore.value = finalScore
  showFormulaBig.value = true

  // SFX：计分爆出
  audio.sfx('scoreBurst')

  await sleep(T(800))

  // ===== 步骤 6：blindScore 累加（RAF 插值）=====
  showFormulaBig.value = false
  const handsBeforeDecrement = store.handsLeft
  store.handsLeft -= 1
  const scoreFrom = store.blindScore
  await animateScoreAdd(scoreFrom, scoreFrom + finalScore, T(600))
  // animateScoreAdd 已经把 store.blindScore 设为终值，这里不再累加

  await sleep(T(200))

  // ===== 步骤 7：出牌区淡出，补牌 =====
  store.playedCards = []
  store.currentHandType = null
  store.currentChips = 0
  store.currentMult = 0

  // 判断通关 / 失败
  if (store.blindScore >= store.currentBlind.target) {
    // 通关：奖励 = $5 + 本手出牌前的剩余手数（含本手）
    store.isAnimating = false
    const reward = store.currentBlind.reward + store.handsLeft
    store.coins += reward
    await sleep(T(300))

    // PRD §10.2 第 5 条：大盲注通关 → won，不进商店
    if (store.currentBlindIndex >= BLINDS.length - 1) {
      audio.sfx('gameWon')
      store.gameState = 'won'
      emit('game-won')
    } else {
      audio.sfx('blindClear')
      // 稍延迟进商店让通关音响完一半再叠门铃
      audio.sfx('enterShop', 0.5)
      store.gameState = 'shop'
      // 准备商店
      prepareShop()
      emit('enter-shop')
    }
    return
  }

  if (store.handsLeft <= 0) {
    // 失败
    audio.sfx('lost')
    store.isAnimating = false
    store.gameState = 'lost'
    emit('game-lost')
    return
  }

  // 补牌
  const needed = 8 - store.handCards.length
  const newCards = store.deck.splice(0, needed)
  store.handCards = [...store.handCards, ...newCards]
  await nextTick()
  await dealCardsAnimation(newCards)

  store.isAnimating = false
}

// ===== 弃牌 =====
async function handleDiscard() {
  if (store.isAnimating || store.selectedIds.size === 0 || store.discardsLeft <= 0) return

  store.isAnimating = true
  audio.sfx('discard')

  const toDiscard = store.handCards.filter(c => store.selectedIds.has(c.id))
  store.handCards = store.handCards.filter(c => !store.selectedIds.has(c.id))
  store.selectedIds = new Set()
  store.discardsLeft -= 1

  // 补牌
  const newCards = store.deck.splice(0, toDiscard.length)
  store.handCards = [...store.handCards, ...newCards]
  await nextTick()
  await dealCardsAnimation(newCards)

  store.isAnimating = false
}

// ===== 步骤 1 飞牌动画（clone 元素飞向出牌区）=====
async function flySelectedCardsToPlayArea(selectedCards) {
  if (!playedAreaRef.value) return

  const targetRect = playedAreaRef.value.getBoundingClientRect()
  const targetCenterX = targetRect.left + targetRect.width / 2
  const targetCenterY = targetRect.top + targetRect.height / 2

  const cardWidth = 100
  const spacing = Math.min(110, (targetRect.width - cardWidth) / Math.max(selectedCards.length - 1, 1))

  const promises = []

  selectedCards.forEach((card, idx) => {
    const srcEl = handCardEls.value[card.id]
    if (!srcEl) return

    const srcRect = srcEl.getBoundingClientRect()
    const totalW = cardWidth + spacing * (selectedCards.length - 1)
    const destX = targetCenterX - totalW / 2 + idx * spacing
    const destY = targetCenterY - 72

    const clone = document.createElement('div')
    clone.style.cssText = `
      position: fixed;
      width: ${cardWidth}px;
      height: 145px;
      background: linear-gradient(180deg, #fff8e1, #f7e9c4);
      border: 2px solid #1a0f24;
      border-radius: 10px;
      box-shadow: 0 3px 8px rgba(0,0,0,.5);
      z-index: 500;
      pointer-events: none;
      left: ${srcRect.left}px;
      top: ${srcRect.top}px;
      transition: left ${T(350)}ms ease, top ${T(350)}ms ease, opacity ${T(350)}ms ease;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      color: ${card.suit === '♥' || card.suit === '♦' ? '#c0392b' : '#1a0a2e'};
    `
    clone.textContent = card.suit
    document.body.appendChild(clone)

    promises.push(
      sleep(16).then(() => {
        clone.style.left = `${destX}px`
        clone.style.top = `${destY}px`
        return sleep(T(350)).then(() => {
          clone.style.opacity = '0'
          setTimeout(() => clone.remove(), T(200))
        })
      })
    )
  })

  await Promise.all(promises)
  await sleep(T(50))
}

// ===== RAF 数字插值 =====
function animateScoreAdd(from, to, duration) {
  return new Promise(resolve => {
    const start = performance.now()
    const diff = to - from
    function frame(now) {
      const progress = Math.min((now - start) / duration, 1)
      store.blindScore = from + diff * progress
      if (progress < 1) {
        requestAnimationFrame(frame)
      } else {
        store.blindScore = to
        resolve()
      }
    }
    requestAnimationFrame(frame)
  })
}

// ===== 飞字：chips =====
function spawnFlyText(text, cls, cardIdx) {
  if (!flyTextContainer.value) return
  const containerRect = flyTextContainer.value.getBoundingClientRect()

  // 找到出牌区的牌位置近似
  const playAreaRect = playedAreaRef.value?.getBoundingClientRect()
  if (!playAreaRect) return

  const cardW = 110
  const startX = playAreaRect.left + 60 + cardIdx * cardW - containerRect.left
  const startY = playAreaRect.top + 20 - containerRect.top

  const el = document.createElement('div')
  el.className = `fly-text ${cls}`
  el.textContent = text
  el.style.cssText = `
    position: absolute;
    left: ${startX}px;
    top: ${startY}px;
    font-family: 'Press Start 2P', monospace;
    font-size: 14px;
    font-weight: 900;
    color: ${cls === 'fly-text-chip' ? '#4dd6ff' : '#ff8844'};
    text-shadow: 0 2px 4px rgba(0,0,0,.8);
    pointer-events: none;
    z-index: 100;
    transition: top ${T(400)}ms ease, opacity ${T(400)}ms ease;
    opacity: 1;
  `
  flyTextContainer.value.appendChild(el)

  requestAnimationFrame(() => {
    el.style.top = `${startY - 50}px`
    el.style.opacity = '0'
  })

  setTimeout(() => el.remove(), T(500))
}

// ===== 飞字：Joker mult =====
function spawnFlyTextJoker(text, cls, jokerIdx) {
  if (!flyTextContainer.value) return
  const containerRect = flyTextContainer.value.getBoundingClientRect()

  // Joker 卡位置近似
  const jokerSection = document.querySelector('.joker-section')
  if (!jokerSection) return
  const jokerRect = jokerSection.getBoundingClientRect()

  const cardW = 148
  const startX = jokerRect.left + 20 + jokerIdx * cardW - containerRect.left
  const startY = jokerRect.top - containerRect.top + 20

  const el = document.createElement('div')
  el.className = `fly-text ${cls}`
  el.textContent = text
  el.style.cssText = `
    position: absolute;
    left: ${startX}px;
    top: ${startY}px;
    font-family: 'Press Start 2P', monospace;
    font-size: 13px;
    font-weight: 900;
    color: #ff8844;
    text-shadow: 0 2px 4px rgba(0,0,0,.8);
    pointer-events: none;
    z-index: 100;
    transition: top ${T(400)}ms ease, opacity ${T(400)}ms ease;
    opacity: 1;
  `
  flyTextContainer.value.appendChild(el)

  requestAnimationFrame(() => {
    el.style.top = `${startY - 60}px`
    el.style.opacity = '0'
  })

  setTimeout(() => el.remove(), T(500))
}

// ===== 排序 =====
const RANK_ORDER = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']
const SUIT_ORDER = ['♠', '♥', '♦', '♣']

function sortByRank() {
  store.handCards = [...store.handCards].sort((a, b) =>
    RANK_ORDER.indexOf(b.rank) - RANK_ORDER.indexOf(a.rank)
  )
}
function sortBySuit() {
  store.handCards = [...store.handCards].sort((a, b) =>
    SUIT_ORDER.indexOf(a.suit) - SUIT_ORDER.indexOf(b.suit)
  )
}

// ===== 商店准备 =====
function prepareShop() {
  const shuffled = [...JOKER_LIBRARY].sort(() => Math.random() - 0.5)
  store.shopItems = shuffled.slice(0, 3)
  store.shopBoughtIds = new Set()
}

// ===== AI 出牌 =====
async function handleAiPlay() {
  if (store.isAnimating || store.aiThinking || store.handsLeft <= 0) return

  store.aiThinking = true

  await sleep(T(800)) // 模拟思考

  // 枚举所有子集 C(n, 1..5)
  const hand = store.handCards
  const n = hand.length

  if (n <= 5) {
    // 降级：全选打出
    store.selectedIds = new Set(hand.map(c => c.id))
  } else {
    // 枚举
    let bestScore = -1
    let bestSubset = []

    function getCombinations(arr, k) {
      const result = []
      function combine(start, current) {
        if (current.length === k) {
          result.push([...current])
          return
        }
        for (let i = start; i < arr.length; i++) {
          current.push(arr[i])
          combine(i + 1, current)
          current.pop()
        }
      }
      combine(0, [])
      return result
    }

    for (let k = 1; k <= Math.min(5, n); k++) {
      const combos = getCombinations(hand, k)
      for (const subset of combos) {
        const { score } = store.simulateScore(subset)
        if (score > bestScore) {
          bestScore = score
          bestSubset = subset
        }
      }
    }

    store.selectedIds = new Set(bestSubset.map(c => c.id))
  }

  store.aiThinking = false
  await sleep(T(200))
  handlePlay()
}

// ===== 对外暴露 =====
defineExpose({ initialDeal, prepareShop })

// 初始化时发牌
onMounted(() => {
  initialDeal()
})
</script>

<style scoped>
.game-area {
  flex: 1;
  height: 100%;
  display: grid;
  grid-template-rows: 230px 1fr 280px;
  overflow: hidden;
  min-width: 0;
}

/* ===== 段 1：Joker 区 ===== */
.joker-section {
  background: rgba(15, 23, 42, 0.6);
  padding: 12px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  overflow: hidden;
}
.section-title {
  font-size: 13px;
  color: #ffc857;
  text-shadow: 2px 2px 0 #000;
  letter-spacing: 1px;
  flex-shrink: 0;
}
.joker-row {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  flex-wrap: nowrap;
  overflow-x: auto;
}
.joker-slot-wrap {
  flex-shrink: 0;
}
.joker-empty-slot {
  width: 140px;
  height: 200px;
  border: 2px dashed rgba(79, 70, 229, 0.4);
  border-radius: 12px;
  background: rgba(79, 70, 229, 0.05);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.empty-plus {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 24px;
  color: #8a9bbf;
  line-height: 1;
}
.empty-text {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 12px;
  color: #8a9bbf;
}

/* ===== 段 2：出牌区 ===== */
.play-section {
  background: rgba(5, 8, 24, 0.5);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 10px 16px;
}
.play-section-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 8px;
  flex-shrink: 0;
}
.section-label-sm {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #8a9bbf;
}
.play-hand-type {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 16px;
  font-weight: 700;
  color: #4dd6ff;
}

.played-cards-area {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  overflow: visible;
  position: relative;
  min-height: 0;
}

.play-empty-hint {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  color: #8a9bbf;
  opacity: 0.55;
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  white-space: nowrap;
}

/* 公式预览（设置开时） */
.formula-preview {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.preview-hand-type {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #4dd6ff;
}
.preview-formula {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-family: 'Press Start 2P', monospace;
  font-weight: 900;
}
.preview-chips { font-size: 20px; color: #4dd6ff; }
.preview-op    { font-size: 14px; color: #c9d2e8; }
.preview-mult  { font-size: 20px; color: #ff8844; }
.preview-score { font-size: 24px; color: #ffc857; }

/* 大公式爆出 */
.formula-big-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: baseline;
  gap: 10px;
  font-family: 'Press Start 2P', monospace;
  font-weight: 900;
  z-index: 50;
  background: rgba(5, 8, 24, 0.85);
  border: 2px solid rgba(255, 200, 87, 0.6);
  border-radius: 16px;
  padding: 16px 24px;
  box-shadow: 0 0 32px rgba(255, 200, 87, 0.4);
}
.fb-chips { font-size: 28px; color: #4dd6ff; }
.fb-x     { font-size: 20px; color: #c9d2e8; }
.fb-mult  { font-size: 28px; color: #ff8844; }
.fb-eq    { font-size: 20px; color: #c9d2e8; }
.fb-score { font-size: 36px; color: #ffc857; }

/* 公式 pop 动画 */
.formula-pop-enter-active { transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1); }
.formula-pop-leave-active { transition: all 0.2s ease; }
.formula-pop-enter-from  { transform: translate(-50%, -50%) scale(0.3); opacity: 0; }
.formula-pop-leave-to    { transform: translate(-50%, -50%) scale(1.1); opacity: 0; }

/* 牌堆 */
.deck-pile {
  position: absolute;
  bottom: 16px;
  right: 16px;
  width: 90px;
  height: 130px;
  pointer-events: none;
  z-index: 2;
}
.deck-layer {
  position: absolute;
  inset: 0;
  background-color: #b91c1c;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  border: 2px solid #1a0f24;
  border-radius: 8px;
}
.deck-back3 { transform: translate(-6px, 6px); opacity: 0.5; }
.deck-back2 { transform: translate(-3px, 3px); opacity: 0.75; }
.deck-back1 { transform: none; }
.deck-count {
  position: absolute;
  bottom: -22px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 16px;
  color: #ffd166;
  white-space: nowrap;
  text-shadow: 1px 1px 0 #000, -1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000;
}

/* 飞字容器 */
.fly-text-container {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 60;
  overflow: visible;
}

/* ===== 段 3：手牌区 ===== */
.hand-section {
  display: flex;
  flex-direction: column;
  padding: 12px 16px 10px;
  gap: 6px;
  overflow-x: hidden;
  overflow-y: visible;
  min-width: 0;
}

.hand-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
}
.hand-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 700;
  color: #ffc857;
}
.hand-count {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #8a9bbf;
}

.hand-cards {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: flex-end;
  flex-wrap: nowrap;
  flex-shrink: 0;
  overflow-x: auto;
  overflow-y: visible;
  width: 100%;
  min-width: 0;
  padding: 36px 16px 0;
  min-height: 181px;
}

.hand-card-wrap {
  flex-shrink: 0;
}

/* 操作按钮行 */
.action-row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-shrink: 0;
  padding-right: 130px; /* 给牌堆留空间 */
  flex-wrap: wrap;
}

/* 基础按钮 */
.px-btn {
  min-height: 52px;
  padding: 10px 18px;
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
  white-space: nowrap;
}
.px-btn:hover:not([disabled]) { transform: translateY(-2px); filter: brightness(1.1) saturate(1.15); }
.px-btn:active:not([disabled]) { transform: translateY(2px); filter: brightness(0.92); }
.px-btn[disabled] { opacity: 0.45; cursor: not-allowed; filter: grayscale(0.3); }

.btn-green {
  background: linear-gradient(180deg, #34d399 0%, #10b981 50%, #059669 100%);
  box-shadow: 0 5px 0 #047857, 0 8px 18px rgba(16,185,129,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
.btn-red {
  background: linear-gradient(180deg, #fb7185 0%, #ef4444 50%, #dc2626 100%);
  box-shadow: 0 5px 0 #991b1b, 0 8px 18px rgba(239,68,68,.3), inset 0 1px 0 rgba(255,255,255,.3);
}
.btn-sort {
  font-size: 14px;
  background: rgba(99, 102, 241, 0.28);
  border-color: rgba(99, 102, 241, 0.5);
  box-shadow: 0 3px 0 rgba(67,56,202,.4), inset 0 1px 0 rgba(255,255,255,.15);
  color: #c9d2e8;
  min-height: 44px;
}
.btn-ai {
  background: linear-gradient(180deg, #c084fc 0%, #a855f7 50%, #7e22ce 100%);
  box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4), inset 0 1px 0 rgba(255,255,255,.3);
  margin-left: auto;
}
.btn-ai.thinking {
  animation: ai-pulse 0.9s ease-in-out infinite;
}

@keyframes ai-pulse {
  0%, 100% { transform: scale(1); box-shadow: 0 5px 0 #581c87, 0 8px 18px rgba(168,85,247,.4); }
  50% { transform: scale(1.05); box-shadow: 0 5px 0 #581c87, 0 12px 28px rgba(168,85,247,.7); }
}

/* pixel font */
.pixel { font-family: 'Press Start 2P', monospace; }
</style>
