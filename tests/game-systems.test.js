'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');

function sectionBetween(start, end) {
  const a = html.indexOf(start), b = html.indexOf(end, a);
  assert.ok(a >= 0, 'Missing source anchor: ' + start);
  assert.ok(b > a, 'Missing end anchor: ' + end);
  return html.slice(a, b);
}

function extractFunction(name, nextAnchor) {
  const start = html.indexOf('function ' + name + '(');
  assert.ok(start >= 0, 'Missing function ' + name);
  const end = html.indexOf(nextAnchor, start);
  assert.ok(end > start, 'Missing boundary after ' + name);
  const source = html.slice(start, end).trim();
  return source.replace(/\s+$/, '');
}

test('save format remains v4 and PERSIST is the single snapshot field allowlist', () => {
  const save = sectionBetween("function makeSaveSnapshot()", "function saveGame(");
  assert.match(save, /version:4/);
  assert.match(save, /for\(const k of PERSIST\) data\.player\[k\]=p\[k\]/);
  const persist = html.match(/const PERSIST = \[([\s\S]*?)\];/);
  assert.ok(persist, 'PERSIST allowlist missing');
  for (const field of ['inventory','equipment','quests','essenceInventory','essenceLoadout','essenceDust','masteryRanks','worldSeed']) {
    assert.match(persist[1], new RegExp("'" + field + "'"), 'PERSIST must retain ' + field);
  }
});

test('save validation accepts only v2/v3/v4 and rejects unknown classes and versions', () => {
  const validation = sectionBetween('function validateSaveEnvelope(input)', 'function parseSaveRaw(');
  assert.match(validation, /version===2/);
  assert.match(validation, /version===3/);
  assert.match(validation, /version!==4/);
  assert.match(validation, /hasClass\(data\.player\.class\)/);
  assert.match(validation, /Неподдерживаемая версия сохранения/);
});

test('save writing keeps a previous snapshot as backup before replacing primary', () => {
  const writer = sectionBetween('function writeSaveSlotData(', 'function makeSaveSnapshot(');
  assert.ok(writer.indexOf('localStorage.setItem(bakKey,previous)') < writer.indexOf('localStorage.setItem(key,raw)'));
  assert.match(writer, /SAVE_BACKUP_KEYS/);
  assert.match(writer, /catch\(e\).*return false/s);
});

test('save normalization bounds inventory, stash, quests, equipment and currencies', () => {
  const normalizer = sectionBetween('function prepareSaveData(input)', 'function migrateV2(');
  assert.match(normalizer, /slice\(0,INV_MAX\)/);
  assert.match(normalizer, /slice\(0,500\)/);
  assert.match(normalizer, /own\(QUESTS,qid\)/);
  assert.match(normalizer, /ITEMS\[en\.id\]\.type===slot/);
  assert.match(normalizer, /p\.gold=finiteSaveNum\(p\.gold,60,0,1e9,true\)/);
});

test('inventory operations guard invalid items, merge stacks and enforce capacity', () => {
  const inventory = sectionBetween('function addEntry(en)', 'function makeEquip(');
  assert.match(inventory, /if\(!ITEMS\[en\.id\]\) return false/);
  assert.match(inventory, /if\(ex\)\{ ex\.qty\+=en\.qty\|\|1; return true; \}/);
  assert.match(inventory, /p\.inventory\.length>=INV_MAX/);
  const remove = sectionBetween('function removeItem(id,qty=1)', 'function equip(');
  assert.match(remove, /return qty===0/);
});

test('essence instances have unique hero sequence IDs and are capped', () => {
  const essence = sectionBetween('function rollEssenceInstance(p,e)', 'function normalizeEssenceProgress(p)');
  assert.match(essence, /p\.essenceSeq=\(p\.essenceSeq\|\|0\)\+1/);
  assert.match(essence, /const id=`ess-/);
  assert.match(essence, /p\.essenceSeq\.toString\(36\)/);
  const progress = sectionBetween('function normalizeEssenceProgress(p)', 'function essenceStatText(');
  assert.match(progress, /slice\(0,ESSENCE_INV_MAX\)/);
  assert.match(progress, /new Set\(\)/);
  const drop = sectionBetween('function tryDropEssence(e)', 'function essenceDustYield(');
  assert.match(drop, /e\.arena\|\|e\.summoned/);
  assert.match(drop, /p\.essenceInventory\.length>=ESSENCE_INV_MAX/);
});

test('essence extraction and upgrade costs remain explicit and upgrades are bounded', () => {
  const costs = sectionBetween('function essenceExtractCost(', 'function essenceTargetGet(');
  assert.match(costs, /gold:/);
  assert.match(costs, /dust:/);
  const upgrade = sectionBetween('function upgradeEssence(where,ref)', 'function essenceSlotGet(');
  assert.match(upgrade, /rank>=ESSENCE_UPGRADE_MAX/);
  assert.match(upgrade, /p\.gold<cost\.gold\|\|p\.essenceDust<cost\.dust/);
  assert.match(upgrade, /essenceTargetStill\(p,where,ref,id\)/);
});

test('quest acceptance and claiming enforce status gates and rewards once', () => {
  const quest = sectionBetween('  accept:qid=>{', '  acceptBounty:i=>');
  assert.match(quest, /questStatus\(qid\)!=='available'/);
  assert.match(quest, /state:'active'/);
  const claim = sectionBetween('  claim:qid=>{', '  acceptBounty:i=>');
  assert.match(claim, /questStatus\(qid\)!=='ready'/);
  assert.match(claim, /state='claimed'/);
  assert.match(claim, /if\(q\.type==='collect'\) removeItem/);
});

test('level progression awards points and opens class choice at configured level', () => {
  const progression = sectionBetween('function addXP(n,raw)', 'function addGold(');
  assert.match(progression, /while\(p\.xp>=p\.xpNext && p\.level<MAX_LEVEL\)/);
  assert.match(progression, /p\.skillPoints\+\+/);
  assert.match(progression, /p\.statPoints\+=3/);
  assert.match(progression, /p\.level===CLASS_PROGRESSION\.classUnlockLevel && p\.class==='traveler'/);
  assert.match(progression, /masteryPointsForLevel/);
});

test('class selection cannot happen before level threshold or after class choice', () => {
  const choose = sectionBetween('function choosePlayerClass(id)', 'function addXP(');
  assert.match(choose, /p\.class!=='traveler'/);
  assert.match(choose, /p\.level<CLASS_PROGRESSION\.classUnlockLevel/);
  assert.match(choose, /!CLASS_BLUEPRINTS\[id\]/);
});

test('mastery normalization cannot award more points than level-earned total', () => {
  const mastery = sectionBetween('function normalizeMastery(p)', 'const xpFor =');
  assert.match(mastery, /const earned=masteryPointsForLevel/);
  assert.match(mastery, /Math\.min\(p\.masteryPoints,Math\.max\(0,earned-spent\)\)/);
});

test('loot table helper is deterministic with an injected RNG and does not mutate game state', () => {
  const fn = extractFunction('rollLootTable', 'function rollEnemyDrops(');
  const context = {};
  vm.runInNewContext(fn + '\nglobalThis.rollLootTable=rollLootTable;', context);
  let values = [0.1, 0.8, 0.2], calls = 0;
  const rng = () => values[calls++];
  const drops = [['potion',0.5],['ore',0.5],['rune',0.25]];
  const result = context.rollLootTable(drops,1,rng);
  assert.deepEqual(Array.from(result), ['potion','rune']);
  assert.equal(calls,3);
  assert.deepEqual(drops, [['potion',0.5],['ore',0.5],['rune',0.25]]);
});
