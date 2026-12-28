import { defineConfig, devices } from '@playwright/test';
const executablePath = process.env.CHROMIUM || undefined;
export default defineConfig({ testDir: 'e2e', fullyParallel: true, use: { baseURL: 'http://localhost:4321', launchOptions: { executablePath, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] } },
  webServer: { command: 'npx astro preview --port 4321', url: 'http://localhost:4321', reuseExistingServer: true },
  projects: [{ name: 'ordinateur', use: { viewport: { width: 1440, height: 900 } } }, { name: 'telephone', use: { ...devices['Pixel 7'] } }] });
