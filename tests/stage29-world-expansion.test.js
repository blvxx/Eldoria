const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.resolve(__dirname,'..','index.html'),'utf8');
function sourceBetween(start,end){const a=html.indexOf(start),b=html.indexOf(end,a+start.length);assert.ok(a>=0&&b>a,'expected source range: '+start);return html.slice(a,b);}
test('Stage 29 expands world bounds and the starting town without moving its centre',()=>{
 assert.match(html,/const TS = 64, WCOLS = 80, WROWS = 56/);
 assert.match(html,/const VILLAGE = \{x:210,y:700,w:1250,h:1050\}/);
 assert.match(html,/const VC = \{x:780,y:1220\}/);
 assert.match(html,/x:275,y:810/);assert.match(html,/x:1185,y:1570/);
});
test('Stage 29 3\/4 follow camera uses one reversible projection',()=>{
 assert.match(html,/const CAMERA_PITCH = 0\.88/);assert.match(html,/const CAMERA_ANCHOR_Y = 0\.54/);
 assert.match(html,/ctx\.scale\(CAMERA_ZOOM,CAMERA_ZOOM\*CAMERA_PITCH\)/);
 assert.match(html,/x:state\.camera\.x\+sx\/z,y:state\.camera\.y\+sy\/\(z\*pitch\)/);
 assert.match(html,/const sx=\(x-cx\)\*CAMERA_ZOOM,sy=\(y-cy\)\*CAMERA_ZOOM\*CAMERA_PITCH/);
 assert.match(html,/p\.x-W\/\(2\*CAMERA_ZOOM\)/);
});
test('Exploration generation has deterministic seed and explicit limits',()=>{
 const limits=sourceBetween('const WORLD_EXPLORATION_LIMITS','const TILE =');
 assert.match(limits,/sectorSize:640/);assert.match(limits,/extraSitesPerRegion:10/);assert.match(limits,/totalSitesPerRegion:12/);assert.match(limits,/totalExtraSites:30/);
 const gen=sourceBetween('function generateExplorationSites','function generateProceduralWorldSites');
 assert.match(gen,/mulberry32\(seed>>>0\)/);assert.match(gen,/sites\.length>=WORLD_EXPLORATION_LIMITS\.extraSitesPerRegion/);
 assert.match(gen,/WORLD_EXPLORATION_LIMITS\.minSeparation/);assert.match(gen,/worldsite:\$\{z\.id\}:\$\{seedTag\}:\$\{suffix\}/);
 const reveal=sourceBetween('function maybeRevealExplorationSites','function generateProceduralWorldSites');
 assert.match(reveal,/WORLD_EXPLORATION_LIMITS\.revealRadius/);assert.match(reveal,/rich:false/);assert.match(reveal,/worldDiscoveries/);
 assert.equal((html.match(/generateExplorationSites\(z\);/g)||[]).length,3);
});
test('World expansion keeps save schema v4 and the existing discovery allow-list',()=>{
 assert.match(html,/const PERSIST = \[[^\]]*'worldDiscoveries'/s);assert.match(html,/data\.version=4/);
 assert.match(html,/worldsite:\(main\|swamp\|ash\):\[0-9a-f\]\{8\}:\[0-9\]\+/);assert.doesNotMatch(html,/data\.version=5/);
});
test('Balance harness is opt-in and reports measured counters without changing combat values',()=>{
 assert.match(html,/get\('balance'\)==='1'/);
 for(const metric of ['simSeconds','worldSeconds','kills','deaths','damageDealt','damageTaken','xpGained','goldGained','enemySpawns'])assert.match(html,new RegExp(metric));
 assert.match(html,/Скопировать JSON/);assert.match(html,/Баланс · тестовый сбор/);assert.match(html,/Боевые параметры не меняются/);
});
