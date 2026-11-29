import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const target = process.argv[2];
if (!target || !/^https?:\/\//.test(target)) {
  throw new Error('Usage: npm run measure:4g -- https://your-final-url');
}
const output = path.resolve('measurement-output');
await fs.mkdir(output, { recursive: true });
const profile = { downloadMbps: 1.6, uploadKbps: 750, latencyMs: 150, cpuRate: 1, width: 390, height: 844 };
const channel = process.env.CHROME_CHANNEL || undefined;
const executablePath = process.env.CHROME_EXECUTABLE || undefined;
const browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}), ...(executablePath ? { executablePath } : {}) });
const runs = [];
try {
  for (let index = 1; index <= 3; index += 1) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    await cdp.send('Network.emulateNetworkConditions', { offline: false, downloadThroughput: 1600000 / 8, uploadThroughput: 750000 / 8, latency: 150, connectionType: 'cellular4g' });
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    const started = new Date().toISOString();
    const response = await page.goto(target, { waitUntil: 'load', timeout: 60000 });
    if (!response || response.status() >= 400) throw new Error('Target failed to load.');
    await page.locator('h1').first().waitFor({ state: 'visible' });
    await page.locator('form').first().waitFor({ state: 'visible' });
    const hero = page.locator('img[data-hero]').first();
    await hero.waitFor({ state: 'visible' });
    await hero.evaluate(async (image) => { await image.decode(); if (!image.naturalWidth) throw new Error('Hero image failed'); });
    const timing = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      return { documentLoadMs: navigation.loadEventEnd - navigation.startTime, readyMs: performance.now() };
    });
    runs.push({ run: index, timestamp: started, url: page.url(), status: response.status(), ...timing, pass: timing.readyMs < 2000 });
    await page.screenshot({ path: path.join(output, `run-${index}.png`), fullPage: true });
    await context.close();
  }
  const report = { target, browser: browser.version(), channel: channel || 'bundled Chromium', profile, maximumReadyMs: Math.max(...runs.map((run) => run.readyMs)), runs };
  await fs.writeFile(path.join(output, '4g-results.json'), `${JSON.stringify(report, null, 2)}\n`);
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (runs.some((run) => !run.pass)) process.exitCode = 1;
} finally {
  await browser.close();
}
