const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
test('Stage 16 biome detail preview is opt-in and does not mutate world objects',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const helperStart=html.indexOf('function stage16DetailHash(c,r,salt)');
 const renderStart=html.indexOf('function drawStage16BiomeDetailPreview(z,cx,cy)');
 const helperEnd=html.indexOf('function drawArenaCrowd(x,y,c,r)',renderStart);
 assert.ok(helperStart>=0&&renderStart>helperStart&&helperEnd>renderStart,'Stage 16 helpers must be defined before arena drawing');
 assert.match(html,/drawStage16BiomeDetailPreview\(z,cx,cy\)/);
 assert.match(html,/params\.get\('biomeDetailPreview'\)!=='1'/);
 for(const asset of ['ground-flora-atlas.webp','ground-rocks-atlas.webp','shore-rock.webp']) assert.ok(html.includes('assets/textures/biome-preview/'+asset));
 const drawBody=html.slice(renderStart,helperEnd);
 assert.match(drawBody,/const biome=z\.id\|\|'main'/,'main overworld must remain the default biome when map id is absent');
 assert.match(drawBody,/biome==='swamp'/);
 assert.match(drawBody,/biome==='ash'/);
 assert.match(drawBody,/stage16DetailHash\(c,r,/);
 assert.doesNotMatch(drawBody,/z\.solids|z\.bushes|z\.flowers|\.push\(|\.splice\(|state\.player/,'preview must be visual-only and must not mutate gameplay state');
 assert.match(html,/if\(!assets\|\|!assets\.enabled\|\|!assets\.ready\|\|!assets\.floraLoaded\|\|!assets\.rocksLoaded\|\|!assets\.shoreLoaded\) return/);
});
