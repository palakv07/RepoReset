import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

// base './' keeps the build deployable on GitHub Pages sub-paths and Cloudflare Pages.
export default defineConfig({
  base: './',
  plugins: [react(), tailwind()],
  test: { include: ['tests/**/*.test.ts'] },
})
