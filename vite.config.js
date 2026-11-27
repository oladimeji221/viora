import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './' lets the built site run from any folder (e.g. http://localhost/viora/dist/)
export default defineConfig({
  base: './',
  plugins: [vue()],
})
