import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { store } from './store.js'

// 启动时初始化游戏状态
store.initGame()

createApp(App).mount('#app')
