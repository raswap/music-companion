import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  // Served from the site root in development; CI sets VITE_BASE to
  // "/<repository>/" for GitHub Pages.
  base: process.env.VITE_BASE ?? '/',
  resolve: {
    // "@/..." is src/...; used to import across page, feature and global boundaries.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  plugins: [
    react(),
    tailwindcss(),
    {
      // public/tanpura/local holds development-only recordings with no
      // redistribution licence; never let a local build ship them.
      name: 'exclude-local-tanpura',
      apply: 'build',
      closeBundle() {
        fs.rmSync('dist/tanpura/local', { recursive: true, force: true })
      },
    },
  ],
  worker: {
    format: 'es',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts', 'scripts/**/*.test.mjs'],
    // Stylesheets are empty in tests, except one imported as text ("?raw").
    css: { include: /\?raw$/ },
  },
})
