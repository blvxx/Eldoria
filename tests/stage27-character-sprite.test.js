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

test('Stage 27 Adventurer atlas loader is opt-in and validates its 384x640 dimensions',()=>{
 const start=html.indexOf('<script id="eldoria-character-sprite-preview-loader">');
 const end=html.indexOf('</script>',start);
 assert.ok(start>=0&&end>start,'Stage 27 loader must exist');
 const loader=html.slice(start,end);
 assert.match(loader,/get\('characterSpritePreview'\)==='1'/);
 assert.match(loader,/if\(!enabled\) return/);
 assert.match(loader,/assets\/sprites\/adventurer-modular\/adventurer-atlas\.webp/);
 assert.match(loader,/naturalWidth!==384/);
 assert.match(loader,/naturalHeight!==640/);
});

test('Stage 27 character adapter covers four directions and four animation states',()=>{
 const helper=sourceBetween('const ADVENTURER_SPRITE_DIRECTIONS','function drawPlayer(){');
 for(const direction of ['down','left','right','up'])assert.match(helper,new RegExp(direction+':'));
 for(const action of ['idle','run','attack1','attack2'])assert.match(helper,new RegExp(action+':'));
 assert.match(helper,/row\*40/);
 assert.match(helper,/frame\*48/);
 assert.match(helper,/const frame=action==='idle'/);
 assert.match(helper,/Math\.floor\(now\*5\.5\)/);
});

test('Stage 27 renderer preserves the procedural renderer as the fallback',()=>{
 const draw=sourceBetween('function drawPlayer(){','function drawHeroAccents');
 assert.match(draw,/if\(!drawAdventurerModularPlayer\(p,now\)\)/);
 assert.match(draw,/drawHumanoid\(p\.x,p\.y/);
 assert.match(draw,/drawHeroAccents\(p\.x,p\.y/);
});

test('Stage 27 visual preview does not edit World_Textures, character state, RNG or saves',()=>{
 const helper=sourceBetween('const ADVENTURER_SPRITE_DIRECTIONS','function drawPlayer(){');
 assert.doesNotMatch(helper,/assets\/textures\//);
 assert.doesNotMatch(helper,/Math\.random|\brandom\s*\(/);
 assert.doesNotMatch(helper,/state\.(?:player|zone|world|dungeon)\.[A-Za-z_$][\w$]*\s*=(?!=)/);
 assert.doesNotMatch(helper,/PERSIST|localStorage|saveGame|loadFromSave/);
 const loader=sourceBetween('<script id="eldoria-character-sprite-preview-loader">','</script>');
 assert.doesNotMatch(loader,/assets\/textures\//);
});
