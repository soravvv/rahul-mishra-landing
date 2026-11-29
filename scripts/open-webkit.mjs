import { webkit } from 'playwright';

// Optional free WebKit inspection; start the production preview separately.
const target = process.argv[2] || 'http://127.0.0.1:4173';
const browser = await webkit.launch({ headless: false });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
await page.goto(target);
await page.pause();
await browser.close();
