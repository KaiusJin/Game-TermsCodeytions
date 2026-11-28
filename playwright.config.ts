import { defineConfig, devices } from '@playwright/test';

const port = 5175;
// Set E2E_URL to test an already-deployed copy of the game (e.g. the one embedded in the CSC site).
const external = (globalThis as { process?: { env: Record<string, string | undefined> } }).process?.env.E2E_URL;

export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  // Several levels animate continuously; too many parallel browsers starve each other of frames.
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: external ?? `http://127.0.0.1:${port}/`,
    ...devices['Desktop Chrome'],
    // Full Chromium (new headless) instead of the headless shell, which can stall input on static frames.
    channel: 'chromium',
    viewport: { width: 1280, height: 900 },
  },
  projects: [
    { name: 'default' },
    // Every agreement must stay solvable when the player asks for reduced motion.
    { name: 'reduced-motion', use: { reducedMotion: 'reduce' } },
  ],
  // Tests run against the production build, which is also what gets deployed.
  webServer: external ? undefined : { command: `npm run build && npx vite preview --port ${port} --strictPort`, url: `http://127.0.0.1:${port}`, reuseExistingServer: false },
});
