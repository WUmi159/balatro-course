<template>
  <div class="joker-card" :class="{ triggered: isTriggered }" :style="rarityStyle">
    <div class="joker-art">{{ joker.art }}</div>
    <div class="joker-name">{{ joker.name }}</div>
    <div class="joker-desc">{{ joker.desc }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RARITY_COLORS } from '../store.js'

const props = defineProps({
  joker: { type: Object, required: true },
  isTriggered: { type: Boolean, default: false },
})

const rarityStyle = computed(() => ({
  '--rarity-color': RARITY_COLORS[props.joker.rarity] || '#6cb4d3',
}))
</script>

<style scoped>
.joker-card {
  width: 140px;
  height: 200px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 12px;
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 8px;
  box-shadow: 0 3px 0 rgba(0,0,0,.5), 0 4px 8px rgba(0,0,0,.3);
  flex-shrink: 0;
  transition: transform 0.3s ease, box-shadow 0.3s ease;

  /* 四角内描边用 outline + 稀有度颜色 */
  outline: 3px solid var(--rarity-color);
  outline-offset: -4px;
}

.joker-card.triggered {
  transform: translateY(-18px) scale(1.15);
  box-shadow: 0 8px 0 rgba(0,0,0,.4), 0 0 24px rgba(255,200,87,.9), 0 0 48px rgba(255,200,87,.5);
}

.joker-art {
  font-size: 52px;
  line-height: 1;
}

.joker-name {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 13px;
  font-weight: 800;
  color: #1a0a2e;
  text-align: center;
}

.joker-desc {
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 11px;
  color: #4a3060;
  text-align: center;
  line-height: 1.3;
}
</style>
