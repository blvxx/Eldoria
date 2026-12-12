const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
function sourceBetween(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a,'expected source range: '+start);
 return html.slice(a,b);
}
test('Stage 28 validates independent cosmetic appearance layers',()=>{
 assert.ok(html.includes('const APPEARANCE_LAYER_DEFAULTS=Object.freeze'));
 assert.ok(html.includes('const APPEARANCE_LAYER_CHOICES=Object.freeze'));
 for(const slot of ['armor','helmet','cape','shield','accessory'])assert.ok(html.includes(slot+':['));
 const resolver=sourceBetween('function resolveCharacterLayers','function appearanceLook');
 assert.ok(resolver.includes("a.hairStyle==='long'&&a.layers.cape==='class'"));
 for(const slot of ['body','armor','cape','hair','helmet','accessory','weapon','shield'])assert.ok(resolver.includes("apply('"+slot+"'"));
 assert.ok(resolver.includes('stack.push'));
});
test('Stage 28 exposes cosmetic layer choices and race details in the creator',()=>{
 for(const id of ['armorLayerOptions','helmetLayerOptions','capeLayerOptions','shieldLayerOptions','accessoryLayerOptions'])assert.ok(html.includes('id="'+id+'"'));
 assert.ok(html.includes('dataset.appearanceLayer'));
 assert.ok(html.includes('Слои меняют только внешний вид'));
 const creator=sourceBetween('function initAppearanceEditor','function initCreator');
 assert.ok(creator.includes("if(draft.layers.helmet==='class')"));
 for(const race of ['dragonkin','goblin','noctari','mycelid','skyran'])assert.ok(html.includes("a.race==='"+race+"'"));
});
test('Stage 28 appearance is saved and older profiles are normalized safely',()=>{
 const persist=sourceBetween('const PERSIST = [','const newHeroId');
 assert.ok(persist.includes("'appearance'"));
 const prepare=sourceBetween('function prepareSaveData','function migrateV2');
 assert.ok(prepare.includes('p.appearance=normalizeAppearance'));
 const snapshot=sourceBetween('function makeSaveSnapshot','function saveGame');
 assert.ok(snapshot.includes('for(const k of PERSIST) data.player[k]=p[k]'));
 assert.ok(html.includes('for(const k of PERSIST) if(d[k]!==undefined && d[k]!==null) p[k]=d[k]'));
});
test('Stage 27 fixed outfit preview falls back for custom appearances and equipment',()=>{
 const compatibility=sourceBetween('function adventurerAtlasSupportsAppearance','function drawAdventurerModularPlayer');
 assert.ok(compatibility.includes("a.race!=='human'"));
 assert.ok(compatibility.includes('a.layers'));
 assert.ok(compatibility.includes('equipment.armor'));
 assert.ok(compatibility.includes('equipment.helmet'));
 const adapter=sourceBetween('function drawAdventurerModularPlayer','function drawPlayer');
 assert.ok(adapter.includes('adventurerAtlasSupportsAppearance(p)'));
});
test('Stage 28 resolver does not touch World_Textures, gameplay values or RNG',()=>{
 const resolver=sourceBetween('function resolveCharacterLayers','function appearanceLook');
 for(const forbidden of ['assets/textures/','Math.random','recalcStats','itemStats','damage','attackCd','collision'])assert.ok(!resolver.includes(forbidden));
});
