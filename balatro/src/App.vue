<template>
  <div class="app-root">
    <!-- 右上角设置按钮（fixed 浮在 viewport） -->
    <button class="settings-gear-btn" @click="openSettings">⚙️</button>

    <!-- 设置 Modal -->
    <SettingsModal />

    <!-- 左 Sidebar（始终显示） -->
    <SideBar @restart="handleRestart" />

    <!-- 右主区 -->
    <main class="main-area">
      <!-- playing 状态：正常游戏 -->
      <GameArea
        v-if="store.gameState === 'playing'"
        ref="gameAreaRef"
        @enter-shop="onEnterShop"
        @game-won="onGameWon"
        @game-lost="onGameLost"
      />

      <!-- shop 状态：商店覆盖整个主区 -->
      <ShopView
        v-else-if="store.gameState === 'shop'"
        @skip="handleShopSkip"
      />

      <!-- won / lost 状态：结束界面 -->
      <EndView
        v-else-if="store.gameState === 'won' || store.gameState === 'lost'"
        :isWon="store.gameState === 'won'"
        @restart="handleRestart"
      />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { store, BLINDS } from './store.js'
import { audio } from './audio.js'
import SideBar from './components/SideBar.vue'
import GameArea from './components/GameArea.vue'
import ShopView from './components/ShopView.vue'
import EndView from './components/EndView.vue'
import SettingsModal from './components/SettingsModal.vue'

// gameAreaRef 不需要了（GameArea 通过 v-if 重新 mount 自动 initialDeal）
const gameAreaRef = ref(null)

onMounted(() => {
  audio.init(store.settings.bgmVolume, store.settings.sfxVolume)
})

watch(
  () => store.settings.bgmVolume,
  (v) => { audio.setBgmVolume(v) }
)
watch(
  () => store.settings.sfxVolume,
  (v) => { audio.setSfxVolume(v) }
)

function handleRestart() {
  // initGame 重置状态，GameArea v-if 重新 mount 后会自动调用 onMounted → initialDeal
  store.initGame()
}

function openSettings() {
  audio.sfx('click')
  store.settingsOpen = true
}

function onEnterShop() {
  // 商店已在 GameArea 的 handlePlay 里 prepareShop
}

function onGameWon() {
  // 直接 won，不进商店
}

function onGameLost() {
  // 直接 lost
}

function handleShopSkip() {
  // 跳过商店 → 进入下一关
  store.currentBlindIndex += 1

  // 如果越界（按理大盲注通关不会进商店，这里保险）
  if (store.currentBlindIndex >= BLINDS.length) {
    store.gameState = 'won'
    return
  }

  // startBlind 重置本关状态（handCards = []），GameArea 重新 mount 后自动 initialDeal
  store.startBlind()
  store.gameState = 'playing'
}
</script>

<style>
/* ===== 全局重置 ===== */
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #ffffff;
  background:
    radial-gradient(ellipse 80% 60% at 50% 40%, rgba(45,64,128,.6), transparent 70%),
    radial-gradient(ellipse 120% 80% at 30% 70%, rgba(74,107,255,.15), transparent 60%),
    repeating-linear-gradient(45deg, rgba(255,255,255,.012) 0 2px, transparent 2px 4px),
    linear-gradient(135deg, #0a1438 0%, #1a2858 50%, #0a1438 100%);
  background-attachment: fixed;
}

#app {
  width: 100%;
  height: 100%;
}
</style>

<style scoped>
.app-root {
  display: flex;
  width: 100%;
  height: 100vh;
  overflow: hidden;
}

/* 设置齿轮按钮（fixed 右上） */
.settings-gear-btn {
  position: fixed;
  top: 16px;
  right: 16px;
  z-index: 100;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(180deg, #fbbf24 0%, #f59e0b 50%, #d97706 100%);
  box-shadow: 0 4px 0 #92400e, 0 6px 12px rgba(245,158,11,.35), inset 0 1px 0 rgba(255,255,255,.3);
  border: 2px solid rgba(0,0,0,.35);
  color: #fff;
  font-size: 22px;
  cursor: pointer;
  display: grid;
  place-items: center;
  transition: all 0.15s ease;
}
.settings-gear-btn:hover {
  transform: translateY(-2px);
  filter: brightness(1.1);
}
.settings-gear-btn:active {
  transform: translateY(2px);
  filter: brightness(0.92);
}

/* 右主区 */
.main-area {
  flex: 1;
  min-width: 0;
  height: 100vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
