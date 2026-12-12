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
test('Stage 25 town-life preview is opt-in and does not request assets',()=>{
 const start=html.indexOf('<script id="eldoria-town-life-preview-loader">');
 const end=html.indexOf('</script>',start);
 assert.ok(start>=0&&end>start,'Stage 25 loader must exist');
 const loader=html.slice(start,end);
 assert.match(loader,/get\('townLifePreview'\)==='1'/);
 assert.match(loader,/window\.ELDORIA_TOWN_LIFE_PREVIEW=/);
 assert.match(loader,/smokePuffs:0/);
 assert.match(loader,/villagerActions:0/);
 assert.match(loader,/eventParticles:0/);
 assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/,'preview must not load external assets');
});
test('Stage 25 ambience is deterministic and bounded to existing settlements',()=>{
 const helper=sourceBetween('function stage25TownEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(helper,/z\.kind==='world'&&z\.village/);
 assert.match(helper,/stage25InsideVillage/);
 assert.match(helper,/Math\.imul/);
 assert.match(helper,/state\.time/);
 assert.match(helper,/preview\.stats\.smokePuffs\+\+/);
 assert.match(helper,/preview\.stats\.villagerActions\+\+/);
 assert.match(helper,/preview\.stats\.eventParticles\+\+/);
 assert.doesNotMatch(helper,/\b(?:random|Math\.random)\s*\(/);
 // Local preview-cache arrays are allowed; gameplay arrays are guarded in the checks below.
 assert.doesNotMatch(helper,/PERSIST|localStorage|saveGame|loadFromSave/);
 assert.doesNotMatch(helper,/state\.(?:player|zone|world|dungeon)\s*\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});
test('Stage 25 animates house signs, chimney smoke and existing market awning',()=>{
 const sprite=sourceBetween('function drawHouseSpriteOverlays(h){','function drawHouseSprite(h){');
 const fallback=sourceBetween('function drawHouse(h){','function drawTower(t){');
 const stall=sourceBetween('function drawStall(s){','function drawWell(o){');
 assert.match(sprite,/drawStage25ChimneySmoke\(h\)/);
 assert.match(fallback,/drawStage25ChimneySmoke\(h\)/);
 assert.match(sprite,/stats\.swingingSigns\+\+/);
 assert.match(fallback,/stats\.swingingSigns\+\+/);
 assert.match(stall,/drawStage25StallAwning\(s\)/);
 assert.doesNotMatch(sprite+fallback+stall,/\b(?:random|Math\.random)\s*\(/);
});
test('Stage 25 villager activity is a render-only overlay; NPC state and world arrays are not updated',()=>{
 const npc=sourceBetween('function drawNPC(n){','function drawNPCLabels(npcs){');
 const helper=sourceBetween('function stage25TownEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(npc,/drawStage25VillagerLife\(n\)/);
 assert.match(helper,/n\.moving/);
 assert.match(helper,/n\.atkAnim>0/);
 assert.doesNotMatch(helper,/\bn\.[A-Za-z_$][\w$]*\s*=(?!=)/);
 assert.doesNotMatch(helper,/z\.(?:npcs|solids|torches|enemies)\s*\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});
test('Stage 25 decorative events are rendered after existing NPCs',()=>{
 const render=sourceBetween('function render(){','function buildMinimapBase(){');
 assert.match(render,/stage25ResetStats\(z\)/);
 assert.match(render,/drawStage25TownEvents\(\)/);
 assert.ok(render.indexOf('drawNPCLabels')<render.indexOf('drawStage25TownEvents'));
 assert.ok(render.indexOf('drawStage25TownEvents')<render.indexOf('drawBobber'));
});
