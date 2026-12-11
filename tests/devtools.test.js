const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
test('code indexer creates symbol index from the real game file',()=>{const out=path.join(root,'.test-index.md');const r=spawnSync(process.execPath,['scripts/index-code.js','index.html',out],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);const s=fs.readFileSync(out,'utf8');assert.match(s,/Индекс кода Эльдории/);assert.match(s,/drawHumanoid/);fs.rmSync(out,{force:true})});
test('slice command returns a requested function',()=>{const r=spawnSync(process.execPath,['scripts/slice.js','drawHumanoid','index.html'],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/drawHumanoid/)});
test('patcher rejects ambiguous SEARCH without modifying source',()=>{const target=path.join(root,'.patch-target.txt'),patch=path.join(root,'.patch-input.txt');fs.writeFileSync(target,'one one');fs.writeFileSync(patch,'<<<<<<< SEARCH\none\n=======\ntwo\n>>>>>>> REPLACE\n');const r=spawnSync(process.execPath,['scripts/apply-patch.js','.patch-target.txt','.patch-input.txt'],{cwd:root,encoding:'utf8'});assert.notEqual(r.status,0);assert.equal(fs.readFileSync(target,'utf8'),'one one');fs.rmSync(target,{force:true});fs.rmSync(patch,{force:true})});

test('context collector packages requested symbols and project constraints',()=>{const r=spawnSync(process.execPath,['scripts/collect-context.js','saveGame','makeSaveSnapshot'],{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/Eldoria AI context bundle/);assert.match(r.stdout,/function saveGame/);assert.match(r.stdout,/function makeSaveSnapshot/);assert.match(r.stdout,/Preserve save v4/);});

test('Dev Console exposes a read-only tabbed inspector with search',()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert.match(html,/data-act="inspector"/);assert.match(html,/function inspectorData\(\)/);assert.match(html,/function renderInspector\(\)/);for(const tab of ['overview','inventory','essences','quests','enemies'])assert.match(html,new RegExp('data-tab="'+tab+'"'));assert.match(html,/eld-dev-inspector-filter/);assert.match(html,/READ-ONLY|Только чтение/);assert.doesNotMatch(html,/character:\{name:p\.name/);});

test('creator delegates race selection in capture phase',()=>{const html=fs.readFileSync(path.join(root,'index.html'),'utf8');const listenerStart=html.indexOf("grid.addEventListener('click',event=>{");const listenerEnd=html.indexOf('},true);',listenerStart);assert.ok(listenerStart>=0&&listenerEnd>listenerStart,'capture-phase race listener must exist');const listener=html.slice(listenerStart,listenerEnd);assert.ok(listener.includes("closest('[data-race]')"));assert.ok(listener.includes('state.selectedRace=id'));assert.ok(listener.includes("classList.toggle('active',x===btn)"));});


test('Stage 15 tree preview is opt-in and retains the existing fallback renderer',()=>{
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const helper=html.indexOf('function drawTreeAssetPreview(t,sway,hidesActor)');
 const tree=html.indexOf('function drawTree(t){');
 assert.ok(helper>=0&&tree>helper,'preview helper must be defined before drawTree');
 assert.match(html,/if\(drawTreeAssetPreview\(t,sw,hidesActor\)\) return/);
 assert.match(html,/params\.get\('assetPreview'\)!=='1'/);
 assert.match(html,/assets\/textures\/tree-preview\/broadleaf-atlas\.webp/);
 assert.match(html,/assets\/textures\/tree-preview\/conifers-atlas\.webp/);
 assert.match(html,/if\(!img\|\|!img\.complete\|\|!img\.naturalWidth\) return false/);
 assert.match(html,/ctx\.imageSmoothingEnabled=false/);
 const helperBody=html.slice(helper,tree);
 assert.doesNotMatch(helperBody,/drawCastShadow|shadow\(/,'tree shadows are already drawn by drawTree before the opt-in helper');

 assert.match(html,/Willow and swamp-specific silhouettes keep their existing hand-drawn renderer/);
});
