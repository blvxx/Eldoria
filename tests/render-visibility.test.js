const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

test('NPC labels are rendered in a separate top layer', () => {
  assert.match(html, /function drawNPCLabels\(npcs\)/);
  assert.match(html, /drawNPCLabels\(z\.npcs\.filter/);
});

test('trees detect actors hidden behind their canopy', () => {
  assert.match(html, /const hidesActor=actors\.some/);
  assert.match(html, /if\(hidesActor\) ctx\.globalAlpha\*=0\.34/);
});

test('NPC body renderer does not draw inline nameplates', () => {
  const match = html.match(/function drawNPC\(n\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(match, 'drawNPC exists');
  assert.doesNotMatch(match[1], /textOutlined\(n\.name/);
});

test('game remains a self-contained HTML document', () => {
  assert.match(html, /^<!DOCTYPE html>/);
  assert.match(html, /<canvas/);
  assert.match(html, /<script>/);
  assert.match(html, /<\/html>\s*$/);
});
