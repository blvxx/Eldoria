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

test('Stage 26 Pixel Crawler NPC loader is opt-in and loads the two documented atlases',()=>{
 const start=html.indexOf('<script id="eldoria-pixel-crawler-npc-preview-loader">');
 const end=html.indexOf('</script>',start);
 assert.ok(start>=0&&end>start,'Stage 26 loader must exist');
 const loader=html.slice(start,end);
 assert.match(loader,/get\('pixelCrawlerNpcPreview'\)==='1'/);
 assert.match(loader,/if\(!enabled\) return/);
 assert.match(loader,/assets\/sprites\/pixel-crawler\/npc-64\.webp/);
 assert.match(loader,/assets\/sprites\/pixel-crawler\/npc-32\.webp/);
 assert.match(loader,/preview\.ready=!!atlas64&&!!atlas32/);
});

test('Stage 26 preview maps only selected clothed profiles and preserves procedural fallback',()=>{
 const helper=sourceBetween('const PIXEL_CRAWLER_NPC_PROFILES','function drawNPC(n){');
 assert.match(helper,/captain:\s*'knight'/);
 assert.match(helper,/merchant:\s*'tavernAHold'/);
 assert.match(helper,/ashKeeper:\s*'wizard'/);
 assert.match(helper,/swampElder:\s*'wizard'/);
 const draw=sourceBetween('function drawNPC(n){','function drawNPCLabels');
 assert.match(draw,/if\(drawPixelCrawlerNPC\(n\)\) return/);
 assert.match(draw,/drawHumanoid\(n\.x,n\.y,look\)/,'unmapped NPCs still use the original renderer');
});

test('Stage 26 sprite rendering is nearest-neighbour and does not change gameplay state or RNG',()=>{
 const helper=sourceBetween('const PIXEL_CRAWLER_NPC_PROFILES','function drawNPC(n){');
 assert.match(helper,/ctx\.imageSmoothingEnabled=false/);
 assert.match(helper,/ctx\.drawImage\(atlas/);
 assert.match(helper,/preview\.stats\.drawCalls\+\+/);
 assert.doesNotMatch(helper,/Math\.random|\brandom\s*\(/);
 assert.doesNotMatch(helper,/state\.(?:player|zone|world|dungeon)\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});

test('Stage 26 source atlas metadata fits within the documented row and frame limits',()=>{
 const helper=sourceBetween('const PIXEL_CRAWLER_NPC_PROFILES','function drawNPC(n){');
 assert.match(helper,/row:\s*12, count:\s*6, frameSize:\s*64/);
 assert.match(helper,/row:\s*2, count:\s*4, frameSize:\s*32/);
});
