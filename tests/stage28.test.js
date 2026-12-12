const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
function sourceBetween(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,'expected source range: '+start);return html.slice(a,b);}
test('Stage 28 roadside stories are opt-in and require no new assets',()=>{
 const start=html.indexOf('<script id="eldoria-roadside-stories-preview-loader">'),end=html.indexOf('</script>',start);assert.ok(start>=0&&end>start,'Stage 28 loader must exist');
 const loader=html.slice(start,end);assert.match(loader,/get\('roadsideStoriesPreview'\)==='1'/);assert.match(loader,/window\.ELDORIA_ROADSIDE_STORIES_PREVIEW=/);assert.match(loader,/new WeakMap\(\)/);assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/);
});
test('Stage 28 vignettes are placed off existing road cells on free grass only',()=>{
 const helpers=sourceBetween('function stage28RestStopsEnabled','function drawStage28RestStop(site){');
 assert.match(helpers,/z\.tiles\[r\*z\.cols\+c\]!==TILE\.PATH/);assert.match(helpers,/z\.tileAt\(sx,sy\)/);assert.match(helpers,/tile!==TILE\.GRASS&&tile!==TILE\.DARK/);assert.match(helpers,/z\.solid\(sx,sy,34\)/);assert.match(helpers,/horizontal=\(left\?1:0\)\+\(right\?1:0\)/);assert.match(helpers,/vertical=\(up\?1:0\)\+\(down\?1:0\)/);assert.match(helpers,/siteReserved\(z\.id\)/);
});
test('Stage 28 protects sites, NPCs, chests and map landmarks from visual placement',()=>{
 const helpers=sourceBetween('function stage28RestStopsEnabled','function drawStage28RestStop(site){');
 for(const name of ['z.camps','z.outposts','z.portals','z.exits','z.generatedSites','z.chests','z.npcs','z.shrines','z.lair','z.waystone','z.stash','z.essenceAltar'])assert.ok(helpers.includes(name),'missing protected source '+name);
});
test('Stage 28 placements are deterministic, cached and do not touch gameplay collections',()=>{
 const helpers=sourceBetween('function stage28RestStopsEnabled','function drawStage28RestStop(site){');
 assert.match(helpers,/stage28StoryHash/);assert.match(helpers,/preview\.cache\.get\(z\)/);assert.match(helpers,/preview\.cache\.set\(z,stops\)/);assert.doesNotMatch(helpers,/s\.candidates=0/);assert.doesNotMatch(helpers,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(helpers,/z\.(?:solids|npcs|enemies|loot|chests|camps|outposts|torches)\s*\.\s*(?:push|pop|splice|sort)\s*\(/);
});
test('Stage 28 scenery has three code-drawn variants and bounded count',()=>{
 const helpers=sourceBetween('function stage28RestStopsEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(helpers,/\['fire','shelter','supplies'\]/);assert.match(helpers,/stops\.length>=3/);assert.match(helpers,/function drawStage28RestStop/);assert.match(helpers,/stats\.restStopsDrawn\+\+/);
 assert.doesNotMatch(helpers,/state\.(?:particles|fx|zones)\s*\./);
});
test('Stage 28 uses only an ephemeral sorted render list, not world object arrays',()=>{
 const r=sourceBetween('function render(){','function buildMinimapBase(){');
 assert.match(r,/stage28ResetStats\(z\)/);assert.match(r,/stage28GetRestStops\(z\)/);assert.match(r,/k:'stage28RestStop'/);assert.match(r,/drawStage28RestStop\(it\.o\)/);
 assert.ok(r.indexOf('stage28GetRestStops(z)')<r.indexOf('list.sort((a,b)=>a.y-b.y)'));
});
