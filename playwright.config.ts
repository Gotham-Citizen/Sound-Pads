import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  use: {
    baseURL: 'http://127.0.0.1:4317',
  },
  webServer: {
    // Build fresh and serve it on a test-only port. reuseExistingServer is off,
    // so the test never runs against an old server. --bypass-lock lets Vite
    // start beside a dev or preview server the user has open.
    command: 'npm run build && npm run preview -- --host 127.0.0.1 --port 4317 --strictPort --bypass-lock',
    url: 'http://127.0.0.1:4317/Sound-Pads/',
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
