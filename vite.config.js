import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => ({
  plugins: [tailwindcss()],
  base: './',
  // The phone demo runs under file:// and cannot import a second JS file.
  build: mode === 'demo' ? { rollupOptions: { output: { inlineDynamicImports: true } } } : {},
}))
