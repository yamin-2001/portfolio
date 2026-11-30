// Shared browser launcher for the check scripts.
//
// Playwright's bundled Chromium is a large download. If it is not installed,
// fall back to the system Chrome so the checks still run.
import { chromium } from 'playwright';
import { existsSync } from 'node:fs';

export function chromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  for (const p of [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ]) {
    if (existsSync(p)) return p;
  }
  return undefined; // fall back to Playwright's own download
}

export function launch() {
  const exe = chromePath();
  return chromium.launch({
    ...(exe ? { executablePath: exe } : {}),
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });
}

export const BASE = process.env.BASE || 'http://localhost:4321/';
