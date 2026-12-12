const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
function sourceBetween(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,'expected source range: '+start);return html.slice(a,b);}
test('Stage 27 night-life preview is opt-in and requests no assets',()=>{
 const start=html.indexOf('<script id="eldoria-night-life-preview-loader">'),end=html.indexOf('</script>',start);assert.ok(start>=0&&end>start,'Stage 27 loader must exist');
 const loader=html.slice(start,end);assert.match(loader,/get\('nightLifePreview'\)==='1'/);assert.match(loader,/window\.ELDORIA_NIGHT_LIFE_PREVIEW=/);assert.match(loader,/nightFactor:0/);assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/);
});
test('Stage 27 night intensity reads the existing day/night clock',()=>{
 const helpers=sourceBetween('function stage27NightEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(helpers,/state\.timeOfDay/);assert.match(helpers,/DAY_LEN/);assert.match(helpers,/-Math\.cos/);assert.match(helpers,/stats\.nightFactor/);assert.match(helpers,/night<\.12/);
});
test('Stage 27 lamp glows reuse existing torch objects with a bounded draw count',()=>{
 const helpers=sourceBetween('function stage27NightEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(helpers,/z\.torches\|\|\[\]/);assert.match(helpers,/\.slice\(0,10\)/);assert.match(helpers,/createRadialGradient/);assert.match(helpers,/stats\.lampGlows\+\+/);
 assert.doesNotMatch(helpers,/z\.(?:torches|npcs|enemies|solids|loot|chests)\s*\.\s*(?:push|pop|splice|sort)\s*\(/);
});
test('Stage 27 fireflies use only existing tree solids and deterministic animation',()=>{
 const helpers=sourceBetween('function stage27NightEnabled','function drawHouseSpriteOverlays(h){');
 assert.match(helpers,/o\.draw==='tree'/);assert.match(helpers,/stage27NightSeed/);assert.match(helpers,/stats\.fireflies\+\+/);assert.match(helpers,/\.slice\(0,4\)/);assert.match(helpers,/ctx\.save\(\)/);assert.match(helpers,/ctx\.restore\(\)/);
 assert.doesNotMatch(helpers,/\b(?:random|Math\.random)\s*\(/);assert.doesNotMatch(helpers,/state\.(?:particles|fx|zones)\s*\./);
});
test('Stage 27 is wired after lighting/weather and resets only preview counters',()=>{
 const r=sourceBetween('function render(){','function buildMinimapBase(){');
 assert.match(r,/stage27ResetStats\(z\)/);assert.ok(r.indexOf('drawStage25TownEvents()')<r.indexOf('drawStage27NightLife(z,view,vis)'));assert.ok(r.indexOf('drawStage27NightLife(z,view,vis)')<r.indexOf('ctx.restore();'));
});
