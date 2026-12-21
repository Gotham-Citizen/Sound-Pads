/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// Dev mode injects inline scripts and styles (HMR), so the policy is build-only.
const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; media-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'"

function cspMeta(): Plugin {
  return {
    name: 'inject-csp-meta',
    apply: 'build',
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' },
    ],
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cspMeta()],
  base: '/Sound-Pads/',
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    // Keep Vitest off the Playwright specs in e2e/.
    include: ['src/test/**/*.test.{ts,tsx}'],
  },
})
