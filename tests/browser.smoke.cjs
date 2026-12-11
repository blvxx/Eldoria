const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    if (await page.locator('body').count() !== 1) throw new Error('Document body did not load');
    if (errors.length) throw new Error(errors.join('\n'));
    console.log('PASS: browser loaded the game without uncaught page errors');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exit(1); });
