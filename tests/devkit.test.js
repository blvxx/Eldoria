const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

test('game remains a self-contained HTML document', () => {
  assert.match(html, /<html[\s>]/i);
  assert.match(html, /<script[\s>]/i);
  assert.match(html, /<\/html>/i);
});

test('project instructions and issue log exist', () => {
  for (const file of ['AGENT.md', 'README.md', 'CHANGELOG.md', 'KNOWN_ISSUES.md', 'TEST-REPORT.md']) {
    assert.ok(fs.existsSync(path.join(root, file)), file + ' is missing');
  }
});

test('main creator screen is present', () => {
  assert.match(html, /creator/i);
  assert.match(html, /playerName|Имя героя/i);
});

test('inline JavaScript parses', () => {
  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x => x[1]).filter(x => x.trim());
  assert.ok(scripts.length > 0, 'No inline scripts found');
  const { spawnSync } = require('node:child_process');
  for (const js of scripts) {
    const result = spawnSync(process.execPath, ['--check', '-'], { input: js, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
  }
});

test('HTML IDs are unique', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(x => x[1]);
  const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual([...new Set(duplicates)], []);
});

test('class resource and weapon extensions are initialized after their tables', () => {
  const resourceDecl = html.indexOf('const RESOURCES =');
  const weaponDecl = html.indexOf('const STARTER_WEAPON =');
  const rangerResource = html.indexOf('RESOURCES.ranger=');
  const travelerResource = html.indexOf('RESOURCES.traveler=');
  const rangerWeapon = html.indexOf('STARTER_WEAPON.ranger=');
  assert.ok(resourceDecl >= 0 && weaponDecl > resourceDecl);
  assert.ok(rangerResource > weaponDecl && travelerResource > weaponDecl && rangerWeapon > weaponDecl);
});

test('Dev Console supports safe copyable diagnostics and QA URL presets', () => {
  assert.match(html, /Копировать отчёт/);
  assert.match(html, /function reportText\(\)/);
  assert.match(html, /имя героя, содержимое сохранений и произвольные параметры URL в отчёт не включаются/);
  assert.match(html, /\['creator','appearance'\]\.includes\(qaMode\)/);
  assert.match(html, /QA preset appearance/);
  assert.match(html, /window\.EldoriaDev=\{open,check:runChecks,log:/);
});
