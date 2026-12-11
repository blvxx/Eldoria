const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));

  try {
    await page.goto('http://127.0.0.1:4173/', { waitUntil: 'domcontentloaded' });
    await page.locator('#playerName').fill('QA RoundTrip');
    await page.locator('#startBtn').waitFor({ state: 'visible' });
    await page.locator('#startBtn').click();
    await page.locator('#game').waitFor({ state: 'visible' });
    await page.waitForFunction(() => window.G && typeof window.G.save === 'function');

    const first = await page.evaluate(() => {
      window.G.save();
      const raw = localStorage.getItem('medievalRPG_v4_save');
      if (!raw) throw new Error('Save slot 1 was not written');
      return JSON.parse(raw);
    });
    assert.equal(first.version, 4, 'new game should write v4 save');
    assert.equal(first.player.name, 'QA RoundTrip');
    assert.equal(first.player.class, 'traveler');
    assert.ok(Array.isArray(first.player.inventory), 'inventory should be persisted');
    assert.ok(first.player.equipment && first.player.equipment.weapon, 'starter equipment should be persisted');
    assert.ok(Object.hasOwn(first.player, 'essenceInventory'), 'essence inventory should be persisted');

    await page.evaluate(() => window.G.save());
    const backup = await page.evaluate(() => localStorage.getItem('medievalRPG_v4_save.bak'));
    assert.ok(backup, 'second save should preserve the previous snapshot as backup');
    const backupData = JSON.parse(backup);
    assert.equal(backupData.player.name, 'QA RoundTrip');
    assert.equal(backupData.version, 4);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => {
      const button = document.querySelector('#loadBtn');
      return button && !button.disabled;
    });
    await page.locator('#loadBtn').click();
    await page.waitForFunction(() => document.querySelector('#game')?.style.display === 'block');
    await page.waitForFunction(() => (document.querySelector('#playerNameDisplay')?.textContent || '').includes('QA RoundTrip'));

    const restored = await page.evaluate(() => {
      const raw = localStorage.getItem('medievalRPG_v4_save');
      return JSON.parse(raw);
    });
    assert.equal(restored.player.name, 'QA RoundTrip');
    assert.equal(restored.player.class, 'traveler');
    assert.deepEqual(errors, [], 'browser should not emit uncaught page errors');
    console.log('PASS: real browser save -> backup -> reload -> continue round-trip (v4)');
  } finally {
    await context.close();
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
