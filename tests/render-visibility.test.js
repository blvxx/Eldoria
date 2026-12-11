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

test('world campsites use the four-frame bonfire sprite with a safe fallback', () => {
  assert.match(html, /function drawBonfireSprite\(x,y,scale=1\)/);
  assert.match(html, /image\.naturalWidth!==128\|\|image\.naturalHeight!==32\) return false/);
  assert.match(html, /Math\.floor\(\(state\.time\|\|0\)\*10\)%4/);
  assert.match(html, /ctx\.imageSmoothingEnabled=false/);
  assert.match(html, /drawBonfireSprite\(x,y\+6,1\)/);
  assert.match(html, /const firePulse=Math\.sin\(state\.time\*11\+x\*\.013\)/);
  assert.match(html, /const firePulse=Math\.sin\(state\.time\*11\+x\*\.013\), fireBob=stage22\?firePulse:Math\.sin\(state\.time\*10\)/);
  assert.match(html, /ELDORIA_DYNAMIC_LIGHTING_PREVIEW/);
  assert.match(html, /glowC\(x,y\+4\+firePulse\*1\.5,stage22\?9\+firePulse\*\.8:6/);
  assert.match(html, /stage22\?24:16/);
});

test('regular oak trees use the pixel-art sprite with a procedural fallback', () => {
  assert.match(html, /function drawTreeSprite\(t\)/);
  assert.match(html, /image\.naturalWidth!==104\|\|image\.naturalHeight!==192/);
  assert.match(html, /\(t\.kind==='oak'\|\|t\.kind==='dead'\|\|t\.kind==='pine'\)&&drawTreeSprite\(t\)/);
  assert.match(html, /if\(t\.kind==='dead'\)\{ sy=96; \}/);
  assert.match(html, /else if\(t\.autumn\)\{ sx=52; \}/);
  assert.match(html, /oakVariants\.src = 'assets\/textures\/nature\/oak-variants\.png'/);
  assert.match(html, /oakLoaded/);
  assert.match(html, /pine\.src = 'assets\/textures\/nature\/pine\.png'/);
  assert.match(html, /image\.naturalWidth!==48\|\|image\.naturalHeight!==80/);
  assert.match(html, /get pineLoaded/);
});

test('bushes use the pixel-art vegetation sprite with a procedural fallback', () => {
  assert.match(html, /bush\.src = 'assets\/textures\/nature\/bush\.png'/);
  assert.match(html, /bushSprite\.naturalWidth===24&&bushSprite\.naturalHeight===24/);
  assert.match(html, /get bushLoaded/);
});

test('rocks use brown and grey pixel-art variants with a procedural fallback', () => {
  assert.match(html, /rocks\.src = 'assets\/textures\/nature\/rocks\.png'/);
  assert.match(html, /image\.naturalWidth!==64\|\|image\.naturalHeight!==48/);
  assert.match(html, /const sx=o\.dark\?32:0/);
  assert.match(html, /if\(drawRockSprite\(o\)\) return/);
  assert.match(html, /get rockLoaded/);
});

test('pink flowers use a pixel-art sprite while other colors keep the original renderer', () => {
  assert.match(html, /pinkFlower\.src = 'assets\/textures\/nature\/pink-flower\.png'/);
  assert.match(html, /image\.naturalWidth!==16\|\|image\.naturalHeight!==32/);
  assert.match(html, /f\.c\.toLowerCase\(\)==='#e8a0bf'&&drawFlowerSprite\(f\)/);
  assert.match(html, /get flowerLoaded/);
});

test('main village houses use the three-variant building atlas and keep a procedural fallback', () => {
  assert.match(html, /houses\.src = 'assets\/textures\/buildings\/houses-atlas\.png'/);
  assert.match(html, /image\.naturalWidth!==192\|\|image\.naturalHeight!==96\|\|h\.stilts/);
  assert.match(html, /ctx\.drawImage\(image,style\*64,0,64,96/);
  assert.match(html, /Math\.max\(1\.4,Math\.min\(2\.45,\(h\.w\|\|150\)\/70\)\)/);
  assert.match(html, /if\(!h\.stilts&&drawHouseSprite\(h\)\) return/);
  assert.match(html, /spriteStyle:0/);
  assert.match(html, /get housesLoaded/);
});

test('tower uses a dedicated pixel-art sprite with the original procedural fallback', () => {
  assert.match(html, /tower\.src = 'assets\/textures\/buildings\/tower\.png'/);
  assert.match(html, /image\.naturalWidth!==64\|\|image\.naturalHeight!==128/);
  assert.match(html, /if\(drawTowerSprite\(t\)\) return/);
  assert.match(html, /get towerLoaded/);
});
