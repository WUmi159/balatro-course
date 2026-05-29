<template>
  <Teleport to="body">
    <div v-if="store.settingsOpen" class="modal-backdrop" @click.self="close">
      <div class="modal-card">
        <div class="modal-title">设置</div>

        <div class="settings-list">
          <!-- BGM 音量 -->
          <div class="setting-row">
            <label class="setting-label">BGM 音量</label>
            <div class="slider-wrap">
              <input
                type="range"
                min="0" max="100"
                v-model.number="store.settings.bgmVolume"
                @change="store.saveSettings()"
                class="slider"
                style="accent-color: #4dd6ff;"
              />
              <span class="slider-val">{{ store.settings.bgmVolume }}</span>
            </div>
          </div>

          <!-- SFX 音量 -->
          <div class="setting-row">
            <label class="setting-label">SFX 音量</label>
            <div class="slider-wrap">
              <input
                type="range"
                min="0" max="100"
                v-model.number="store.settings.sfxVolume"
                @change="store.saveSettings()"
                class="slider"
                style="accent-color: #ff8844;"
              />
              <span class="slider-val">{{ store.settings.sfxVolume }}</span>
            </div>
          </div>

          <!-- 动画速度 -->
          <div class="setting-row">
            <label class="setting-label">动画速度</label>
            <div class="radio-group">
              <button
                v-for="opt in speedOptions"
                :key="opt.value"
                class="speed-btn"
                :class="{ active: store.settings.animSpeed === opt.value }"
                @click="setAnimSpeed(opt.value)"
              >{{ opt.label }}</button>
            </div>
          </div>

          <!-- 公式预览 -->
          <div class="setting-row">
            <label class="setting-label">显示出牌公式预览</label>
            <button
              class="toggle-btn"
              :class="{ on: store.settings.showFormulaPreview }"
              @click="toggleFormula"
            >
              <span class="toggle-knob"></span>
            </button>
          </div>
        </div>

        <div class="modal-footer">
          <button class="px-btn btn-close" @click="close">关闭</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { store } from '../store.js'
import { audio } from '../audio.js'

function close() {
  audio.sfx('click')
  store.settingsOpen = false
}

const speedOptions = [
  { value: 'slow', label: '慢' },
  { value: 'normal', label: '普通' },
  { value: 'fast', label: '快' },
]

function setAnimSpeed(val) {
  store.settings.animSpeed = val
  store.saveSettings()
}

function toggleFormula() {
  store.settings.showFormulaPreview = !store.settings.showFormulaPreview
  store.saveSettings()
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: grid;
  place-items: center;
  z-index: 200;
}

.modal-card {
  width: 380px;
  background: linear-gradient(180deg, #1e3068 0%, #0a1438 100%);
  border: 2px solid #4a6bff;
  border-radius: 14px;
  padding: 22px 24px 18px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
}

.modal-title {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 22px;
  font-weight: 800;
  color: #ffd166;
  text-align: center;
  margin-bottom: 18px;
}

.settings-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.setting-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.setting-label {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 600;
  color: #c9d2e8;
  flex: 1;
}

.slider-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
}
.slider {
  width: 130px;
}
.slider-val {
  font-family: 'VT323', monospace;
  font-size: 18px;
  color: #ffc857;
  min-width: 30px;
  text-align: right;
}

/* 动画速度 radio */
.radio-group {
  display: flex;
  gap: 4px;
}
.speed-btn {
  padding: 5px 12px;
  border-radius: 6px;
  background: rgba(74, 107, 255, 0.15);
  border: 1px solid rgba(74, 107, 255, 0.35);
  color: #8a9bbf;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}
.speed-btn.active {
  background: #4a6bff;
  color: #fff;
  border-color: #4a6bff;
}
.speed-btn:hover:not(.active) {
  background: rgba(74, 107, 255, 0.3);
  color: #c9d2e8;
}

/* toggle */
.toggle-btn {
  width: 42px;
  height: 24px;
  border-radius: 12px;
  background: rgba(74, 107, 255, 0.2);
  border: 2px solid rgba(74, 107, 255, 0.4);
  position: relative;
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}
.toggle-btn.on {
  background: #4a6bff;
  border-color: #4a6bff;
}
.toggle-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.2s;
}
.toggle-btn.on .toggle-knob {
  transform: translateX(18px);
}

/* Modal 底部 */
.modal-footer {
  display: flex;
  justify-content: center;
  margin-top: 20px;
}

/* 按钮 */
.px-btn {
  min-height: 40px;
  padding: 8px 28px;
  border-radius: 10px;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  text-shadow: 0 1px 2px rgba(0,0,0,.45);
  border: 2px solid rgba(0,0,0,.35);
  transition: all 0.15s ease;
  cursor: pointer;
  color: #fff;
}
.px-btn:hover { transform: translateY(-2px); filter: brightness(1.1); }
.px-btn:active { transform: translateY(2px); filter: brightness(0.92); }

.btn-close {
  background: linear-gradient(180deg, #818cf8 0%, #6366f1 50%, #4338ca 100%);
  box-shadow: 0 4px 0 #312e81, inset 0 1px 0 rgba(255,255,255,.3);
}
</style>
