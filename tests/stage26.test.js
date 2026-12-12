const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
function sourceBetween(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,'expected source range: '+start);return html.slice(a,b);}
test('Stage 26 world-life preview is opt-in and requests no assets',()=>{
 const start=html.indexOf('<script id="eldoria-world-life-preview-loader">'),end=html.indexOf('</script>',start);assert.ok(start>=0&&end>start,'Stage 26 loader must exist');
 const loader=html.slice(start,end);assert.match(loader,/get\('worldLifePreview'\)==='1'/);assert.match(loader,/window\.ELDORIA_WORLD_LIFE_PREVIEW=/);assert.match(loader,/new WeakMap\(\)/);assert.match(loader,/distantCaravans:0/);assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/);
});
test('Stage 26 road convoys use existing path tiles and a visual-only cache',()=>{
 const helpers=sourceBetween('function stage26WorldEnabled','function drawHouseSpriteOverlays(h){');assert.match(helpers,/tiles\[r\*cols\+c\]!==TILE\.PATH/);assert.match(helpers,/preview\.cache\.get\(z\)/);assert.match(helpers,/preview\.cache\.set\(z,result\)/);assert.match(helpers,/drawStage26DistantCaravan/);assert.match(helpers,/stats\.distantCaravans\+\+/);
 assert.doesNotMatch(helpers,/\b(?:random|Math\.random)\s*\(/);// Local preview-cache arrays are allowed; gameplay collections are checked explicitly.assert.doesNotMatch(helpers,/z\.(?:npcs|enemies|solids|loot|chests)\s*\.(?:push|pop|splice)\s*\(/);assert.doesNotMatch(helpers,/PERSIST|localStorage|saveGame|loadFromSave/);
});
test('Stage 26 bird flocks read existing trees and do not spawn world objects',()=>{
 const helpers=sourceBetween('function stage26WorldEnabled','function drawHouseSpriteOverlays(h){');assert.match(helpers,/o\.draw==='tree'/);assert.match(helpers,/drawStage26BirdFlock/);assert.match(helpers,/stats\.birdFlocks\+\+/);assert.match(helpers,/stats\.birds\+=4/);assert.doesNotMatch(helpers,/z\.(?:npcs|enemies|solids|loot|chests)\s*\.(?:push|pop|splice)\s*\(/);assert.doesNotMatch(helpers,/\b(?:random|Math\.random)\s*\(/);
});
test('Stage 26 weather details read the current weather and add no game particles',()=>{
 const w=sourceBetween('function drawStage26WeatherDetails(){','function drawHouseSpriteOverlays(h){');assert.match(w,/state\.weather&&state\.weather\.type/);assert.match(w,/weather==='rain'/);assert.match(w,/weather==='storm'/);assert.match(w,/weather==='fog'/);assert.match(w,/stats\.weatherMotes\+\+/);assert.doesNotMatch(w,/state\.particles|state\.fx|state\.zones|Math\.random|\brandom\s*\(/);assert.doesNotMatch(w,/state\.weather\s*=|state\.weather\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});
test('Stage 26 is wired into the world render and weather overlay',()=>{
 const r=sourceBetween('function render(){','function buildMinimapBase(){');assert.match(r,/stage26ResetStats\(z\)/);assert.ok(r.indexOf('drawParallaxFog(cx,cy)')<r.indexOf('drawStage26WorldLife(z,view,vis)'));assert.ok(r.indexOf('drawStage26WorldLife(z,view,vis)')<r.indexOf('drawZones()'));assert.ok(r.indexOf('drawWeather()')<r.indexOf('drawStage26WeatherDetails()'));assert.ok(r.indexOf('drawStage26WeatherDetails()')<r.indexOf('drawDepthAtmosphere()'));
});
