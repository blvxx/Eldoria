const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');

function sourceBetween(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a+start.length);
 assert.ok(a>=0&&b>a, 'expected source range: '+start);
 return html.slice(a,b);
}

test('Stage 23 parallax and biome atmosphere preview is opt-in and code-only',()=>{
 const loaderStart=html.indexOf('<script id="eldoria-parallax-atmosphere-preview-loader">');
 const loaderEnd=html.indexOf('</script>',loaderStart);
 assert.ok(loaderStart>=0&&loaderEnd>loaderStart,'Stage 23 preview loader must exist');
 const loader=html.slice(loaderStart,loaderEnd);
 assert.match(loader,/get\('parallaxAtmospherePreview'\)==='1'/);
 assert.match(loader,/window\.ELDORIA_PARALLAX_PREVIEW=/);
 assert.match(loader,/backgroundLayers:0/);
 assert.match(loader,/foregroundLayers:0/);
 assert.match(loader,/shadowPasses:0/);
 assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/,'preview must not load external assets');
});

test('Stage 23 draws two deterministic biome-specific distant parallax layers',()=>{
 const pass=sourceBetween('function drawParallaxFog(cx,cy){','function drawDepthAtmosphere(){');
 assert.match(pass,/ridgeTones=\{main:/);
 assert.match(pass,/swamp:/);
 assert.match(pass,/ash:/);
 assert.match(pass,/if\(stage23\)/);
 assert.match(pass,/for\(let layer=0;layer<2;layer\+\+\)/);
 assert.match(pass,/preview\.stats\.backgroundLayers=2/);
 assert.match(pass,/ctx\.globalCompositeOperation='multiply'/);
 assert.doesNotMatch(pass,/\b(?:random|Math\.random)\s*\(/,'parallax animation must not consume gameplay RNG');
 assert.doesNotMatch(pass,/\.(?:push|pop|splice|sort)\s*\(/,'parallax pass must not mutate world arrays');
});

test('Stage 23 foreground atmosphere is limited to the viewport edges and biome palette',()=>{
 const pass=sourceBetween('function drawDepthAtmosphere(){','// Stage 21 — opt-in, theme-specific dungeon atmosphere; screen-space only.');
 assert.match(pass,/stage23=!!\(preview&&preview\.enabled&&world\)/,'foreground should only be enabled in open-world scenes');
 assert.match(pass,/tones=\{main:/);
 assert.match(pass,/swamp:/);
 assert.match(pass,/ash:/);
 assert.match(pass,/ctx\.moveTo\(-8,H\)/);
 assert.match(pass,/ctx\.moveTo\(W\+8,H\)/);
 assert.match(pass,/preview\.stats\.foregroundLayers=3/);
 assert.doesNotMatch(pass,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(pass,/\.(?:push|pop|splice|sort)\s*\(/);
});

test('Stage 23 volumetric soft shadows are bounded and preserve the original fallback',()=>{
 const pass=sourceBetween('function drawCastShadow(x,y,width,height,alpha=0.14){','function glowC(');
 assert.match(pass,/stage23\?0\.56:0\.42/,'the old shadow length remains the default');
 assert.match(pass,/stage23&&preview\.stats&&preview\.stats\.shadowPasses<28/,'secondary shadow work is capped');
 assert.match(pass,/ctx\.createRadialGradient/);
 assert.match(pass,/preview\.stats\.shadowPasses\+\+/);
 assert.match(pass,/ctx\.createLinearGradient/,'the original directional shadow remains in place');
 assert.doesNotMatch(pass,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(pass,/\.(?:push|pop|splice|sort)\s*\(/);
});

test('Stage 23 rendering remains visual-only and does not add game entities or save fields',()=>{
 const region=sourceBetween('function drawCastShadow(x,y,width,height,alpha=0.14){','function glowC(')+
  sourceBetween('function drawParallaxFog(cx,cy){','function drawDepthAtmosphere(){')+
  sourceBetween('function drawDepthAtmosphere(){','// Stage 21 — opt-in, theme-specific dungeon atmosphere; screen-space only.');
  assert.doesNotMatch(region,/state\.(?:player|zone|world|dungeon)\s*\.[A-Za-z_$][\w$]*\s*=(?!=)/,'render-only helpers must not assign to gameplay state');
 assert.doesNotMatch(region,/PERSIST|localStorage|saveGame|loadFromSave/);
});
