const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const raceBlock = html.slice(html.indexOf('const RACES = {'), html.indexOf('const CLASSES = {'));
const raceIds = ['human','sylvant','stoneborn','dragonite','noctari','eiri','vargar','nerid','goblin','skyran','ashkin','mycelid'];

test('Stage 14.1 defines exactly the twelve planned playable races', () => {
  assert.ok(raceBlock.length > 0, 'race data block exists');
  for (const id of raceIds) assert.match(raceBlock, new RegExp('\\b' + id + ':\\s*\\{'), id + ' is defined');
  assert.equal((raceBlock.match(/:\s*\{name:/g) || []).length, 12);
});

test('each race has a trait, active ability and stat modifiers', () => {
  for (const id of raceIds) {
    const start = raceBlock.indexOf(id + ':{');
    const next = raceBlock.indexOf('\n ', start + 1);
    const entry = raceBlock.slice(start, next < 0 ? raceBlock.length : next);
    assert.match(entry, /trait:/, id + ' trait');
    assert.match(entry, /ability:/, id + ' active ability');
    assert.match(entry, /stats:\{/, id + ' stats');
  }
});

test('character creation requires both class and race selection', () => {
  assert.match(html, /state\.selectedClass && state\.selectedRace/);
  assert.match(html, /newPlayer\(name,state\.selectedClass,state\.selectedRace\)/);
  assert.match(html, /id="raceGrid"/);
});

test('race is persisted and legacy saves safely default to humans', () => {
  assert.match(html, /'name','class','race','level'/);
  assert.match(html, /p\.race=RACES\[p\.race\]\?p\.race:'human'/);
});

test('racial modifiers are applied during stat recalculation', () => {
  assert.match(html, /const race=RACES\[p\.race\]\|\|RACES\.human/);
  assert.match(html, /k==='hpRegen'\|\|k==='manaRegen'/);
});
