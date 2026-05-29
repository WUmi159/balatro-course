import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  // GitHub Pages 仓库子路径
  base: process.env.NODE_ENV === 'production' ? '/balatro-course/' : './',
})
