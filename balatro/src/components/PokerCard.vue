<template>
  <div
    class="poker-card"
    :class="{
      selected: selected,
      'red-suit': isRed,
      'highlight-step': highlightActive,
    }"
    @click="$emit('click')"
  >
    <!-- 左上角 -->
    <div class="card-corner top-left">
      <div class="card-rank" :class="{ 'red-text': isRed }">{{ card.rank }}</div>
      <div class="card-suit" :class="{ 'red-text': isRed }">{{ card.suit }}</div>
    </div>
    <!-- 中央花色 -->
    <div class="card-center" :class="{ 'red-text': isRed }">{{ card.suit }}</div>
    <!-- 右下角（倒置） -->
    <div class="card-corner bottom-right">
      <div class="card-rank" :class="{ 'red-text': isRed }">{{ card.rank }}</div>
      <div class="card-suit" :class="{ 'red-text': isRed }">{{ card.suit }}</div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  card: { type: Object, required: true },
  selected: { type: Boolean, default: false },
  highlightActive: { type: Boolean, default: false },
})

defineEmits(['click'])

const isRed = computed(() => props.card.suit === '♥' || props.card.suit === '♦')
</script>

<style scoped>
.poker-card {
  width: 100px;
  height: 145px;
  background: linear-gradient(180deg, #fff8e1, #f7e9c4);
  border: 2px solid #1a0f24;
  border-radius: 10px;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
  box-shadow: 0 3px 0 rgba(0,0,0,.5), 0 4px 8px rgba(0,0,0,.3);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
  user-select: none;
}

.poker-card:hover {
  filter: brightness(1.05);
}

.poker-card.selected {
  transform: translateY(-22px);
  box-shadow: 0 6px 0 rgba(74,107,255,.5), 0 10px 20px rgba(74,107,255,.4);
}

.poker-card.highlight-step {
  transform: translateY(-18px);
  box-shadow: 0 4px 16px rgba(77, 214, 255, 0.8), 0 0 24px rgba(77, 214, 255, 0.5);
  filter: brightness(1.1);
}

.card-corner {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  line-height: 1;
}
.top-left {
  top: 6px;
  left: 7px;
}
.bottom-right {
  bottom: 6px;
  right: 7px;
  transform: rotate(180deg);
}

.card-rank {
  font-family: 'Inter', 'PingFang SC', sans-serif;
  font-size: 16px;
  font-weight: 900;
  color: #1a0a2e;
}
.card-suit {
  font-size: 13px;
  color: #1a0a2e;
}
.card-center {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 36px;
  color: #1a0a2e;
  line-height: 1;
}

.red-text { color: #c0392b; }
</style>
