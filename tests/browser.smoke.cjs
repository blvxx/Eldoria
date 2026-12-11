const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  const defaultTreeAssetRequests=[];
  page.on('request',req=>{if(req.url().includes('/assets/textures/tree-preview/'))defaultTreeAssetRequests.push(req.url())});
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const response=await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  if(!response||!response.ok())throw new Error('Game page failed to load');
  await page.waitForTimeout(1000);
  if(defaultTreeAssetRequests.length)throw new Error('Tree preview assets were requested without ?assetPreview=1');
  await page.waitForFunction(()=>window.__eldoriaWorldSprites&&window.__eldoriaWorldSprites.bonfireLoaded&&window.__eldoriaWorldSprites.oakLoaded&&window.__eldoriaWorldSprites.pineLoaded&&window.__eldoriaWorldSprites.bushLoaded&&window.__eldoriaWorldSprites.rockLoaded&&window.__eldoriaWorldSprites.flowerLoaded&&window.__eldoriaWorldSprites.housesLoaded&&window.__eldoriaWorldSprites.towerLoaded,null,{timeout:5000});
  const worldSpriteInfo=await page.evaluate(()=>({loaded:window.__eldoriaWorldSprites.bonfireLoaded,frame:window.__eldoriaWorldSprites.bonfireFrame,oakLoaded:window.__eldoriaWorldSprites.oakLoaded,pineLoaded:window.__eldoriaWorldSprites.pineLoaded,bushLoaded:window.__eldoriaWorldSprites.bushLoaded,rockLoaded:window.__eldoriaWorldSprites.rockLoaded,flowerLoaded:window.__eldoriaWorldSprites.flowerLoaded,housesLoaded:window.__eldoriaWorldSprites.housesLoaded,towerLoaded:window.__eldoriaWorldSprites.towerLoaded}));
  if(!worldSpriteInfo.loaded)throw new Error('Bonfire world sprite did not load');
  if(worldSpriteInfo.frame<0||worldSpriteInfo.frame>3)throw new Error('Bonfire animation frame is out of range');
  if(await page.locator('body').count()!==1)throw new Error('Document body missing');
  if(await page.locator('canvas').count()===0)throw new Error('No Canvas element found');
  if(errors.length)throw new Error(errors.join('\n'));

  const debug=await browser.newPage();
  const debugErrors=[];
  debug.on('pageerror',e=>debugErrors.push(e.message));
  await debug.goto('http://127.0.0.1:4173/?debug=1&qa=creator',{waitUntil:'domcontentloaded'});
  await debug.waitForTimeout(500);
  if(await debug.locator('#eld-dev-console').count()!==1)throw new Error('Dev Console did not open from debug URL');
  const raceButtons=debug.locator('#raceGrid [data-race]');
  const raceCount=await raceButtons.count();
  if(raceCount<12)throw new Error('Expected all available race choices, found '+raceCount);
  for(let i=0;i<raceCount;i++){
   const race=debug.locator('#raceGrid [data-race]').nth(i);
   const id=await race.getAttribute('data-race');
   await race.click();
   if(!await race.evaluate(el=>el.classList.contains('active')))throw new Error('Race selection did not activate: '+id);
  }
  await debug.locator('#playerName').fill('Tester');
  if(await debug.locator('#startBtn').isDisabled())throw new Error('Start game remained disabled after entering name and selecting a race');
  const report=await debug.evaluate(()=>window.EldoriaDev.report());
  if(!report.includes('ЭЛЬДОРИЯ — ОТЧЁТ ДИАГНОСТИКИ'))throw new Error('Diagnostic report header missing');
  if(!report.includes('QA preset: creator'))throw new Error('QA preset was not recorded');
  if(/playerName.*value|localStorage|SAVE_SLOT/i.test(report))throw new Error('Diagnostic report may contain private save data');
  await debug.locator('#eld-dev-console [data-act="inspector"]').click();
  if(await debug.locator('#eld-dev-console .eld-dev-inspector-tools').isHidden())throw new Error('Inspector controls did not open');
  for(const tab of ['overview','inventory','essences','quests','enemies']){
   await debug.locator('#eld-dev-console [data-tab="'+tab+'"]').click();
   if(await debug.locator('#eld-dev-console [data-tab="'+tab+'"]').getAttribute('aria-pressed')!=='true')throw new Error('Inspector tab did not activate: '+tab);
  }
  await debug.locator('#eld-dev-console .eld-dev-inspector-filter').fill('healthPotion');
  if(!await debug.locator('#eld-dev-console .eld-dev-inspector').isVisible())throw new Error('Inspector output is not visible');
  if(debugErrors.length)throw new Error(debugErrors.join('\n'));

  const spritePage=await browser.newPage(),spriteErrors=[];
  spritePage.on('pageerror',e=>spriteErrors.push(e.message));
  spritePage.on('console',m=>{if(m.type()==='error')spriteErrors.push(m.text())});
  const spriteResponse=await spritePage.goto('http://127.0.0.1:4173/tools/sprite-lab.html',{waitUntil:'domcontentloaded'});
  if(!spriteResponse||!spriteResponse.ok())throw new Error('Sprite lab failed to load');
  await spritePage.waitForFunction(()=>window.spriteLab&&window.spriteLab.ready);
  const initialFrame=await spritePage.evaluate(()=>window.spriteLab.frame);
  await spritePage.waitForFunction(frame=>window.spriteLab.frame!==frame,initialFrame,{timeout:1500});
  const spriteInfo=await spritePage.evaluate(()=>({frame:window.spriteLab.frame,width:window.spriteLab.image.naturalWidth,height:window.spriteLab.image.naturalHeight}));
  if(spriteInfo.width!==128||spriteInfo.height!==32)throw new Error('Unexpected bonfire sprite sheet size: '+JSON.stringify(spriteInfo));
  if(spriteErrors.length)throw new Error(spriteErrors.join('\\n'));
  await spritePage.screenshot({path:'artifacts/sprite-lab.png'}).catch(()=>{});
  await spritePage.close();

  const treePreviewPage=await browser.newPage(),treePreviewErrors=[];
  await treePreviewPage.addInitScript(()=>{
   window.__eldoriaPreviewDrawCalls=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/tree-preview/')){
     window.__eldoriaPreviewDrawCalls.push({url:image.src,sx:args[0],sy:args[1],sw:args[2],sh:args[3]});
    }
    return original.call(this,image,...args);
   };
  });
  treePreviewPage.on('pageerror',e=>treePreviewErrors.push(e.message));
  treePreviewPage.on('console',m=>{if(m.type()==='error')treePreviewErrors.push(m.text())});
  const treePreviewResponse=await treePreviewPage.goto('http://127.0.0.1:4173/?assetPreview=1',{waitUntil:'domcontentloaded'});
  if(!treePreviewResponse||!treePreviewResponse.ok())throw new Error('Tree preview URL failed to load');
  await treePreviewPage.waitForFunction(()=>window.ELDORIA_TREE_ASSET_PREVIEW&&window.ELDORIA_TREE_ASSET_PREVIEW.ready,null,{timeout:5000});
  const treePreviewInfo=await treePreviewPage.evaluate(()=>{
   const p=window.ELDORIA_TREE_ASSET_PREVIEW;
   return {broadleafLoaded:p.broadleafLoaded,conifersLoaded:p.conifersLoaded,broadleaf:[p.broadleaf.naturalWidth,p.broadleaf.naturalHeight],conifers:[p.conifers.naturalWidth,p.conifers.naturalHeight]};
  });
  if(!treePreviewInfo.broadleafLoaded||treePreviewInfo.broadleaf[0]!==380||treePreviewInfo.broadleaf[1]!==128)throw new Error('Broadleaf preview atlas did not load at expected dimensions: '+JSON.stringify(treePreviewInfo));
  if(!treePreviewInfo.conifersLoaded||treePreviewInfo.conifers[0]!==108||treePreviewInfo.conifers[1]!==103)throw new Error('Conifer preview atlas did not load at expected dimensions: '+JSON.stringify(treePreviewInfo));
  if(treePreviewErrors.length)throw new Error(treePreviewErrors.join('\\n'));

  // Exercise the real world renderer, not just image loading on the creator screen.
  await treePreviewPage.locator('#playerName').fill('Stage15 QA');
  await treePreviewPage.locator('#startBtn').click();
  await treePreviewPage.locator('#game').waitFor({state:'visible',timeout:5000});
  await treePreviewPage.waitForTimeout(600);
  if(await treePreviewPage.locator('#modal').evaluate(el=>el.classList.contains('open'))){
   await treePreviewPage.keyboard.press('Escape');
  }
  const forestTarget=await treePreviewPage.evaluate(()=>{
   const trees=(state.zone&&state.zone.solids||[]).filter(o=>o.draw==='tree');
   let best=null,bestScore=-1;
   for(const anchor of trees){
    const nearby=trees.filter(t=>Math.abs(t.x-anchor.x)<560&&Math.abs(t.y-anchor.y)<340);
    const oaks=nearby.filter(t=>t.kind==='oak').length;
    const dead=nearby.filter(t=>t.kind==='dead').length;
    const conifers=nearby.filter(t=>t.kind==='pine').length;
    const score=nearby.length+Math.min(oaks,conifers)*70+dead*0.1;
    if(oaks&&conifers&&score>bestScore){
     bestScore=score;
     best={x:anchor.x,y:anchor.y,count:nearby.length,oaks,dead,conifers};
    }
   }
   if(!best)return {available:false,treeCount:trees.length};
   state.player.x=best.x;state.player.y=best.y;
   state.player.vx=0;state.player.vy=0;
   snapCamera();
   return {available:true,...best};
  });
  if(!forestTarget.available)throw new Error('No mixed broadleaf/conifer cluster found for the Stage 15 visual smoke test: '+JSON.stringify(forestTarget));
  await treePreviewPage.waitForTimeout(900);
  const previewDrawCounts=await treePreviewPage.evaluate(()=>{
   const calls=window.__eldoriaPreviewDrawCalls;
   return {
    oak:calls.filter(c=>c.url.includes('broadleaf-atlas.webp')&&c.sx<304).length,
    dead:calls.filter(c=>c.url.includes('broadleaf-atlas.webp')&&c.sx===304).length,
    conifers:calls.filter(c=>c.url.includes('conifers-atlas.webp')).length
   };
  });
  if(previewDrawCounts.oak===0||previewDrawCounts.conifers===0)throw new Error('The green/autumn oak and conifer sprites must both be drawn in the forest scene: '+JSON.stringify({forestTarget,previewDrawCounts}));
  await treePreviewPage.screenshot({path:'artifacts/tree-texture-preview-world.png',fullPage:true});
  console.log('Stage 15 forest preview:',JSON.stringify({forestTarget,previewDrawCounts}));
  await treePreviewPage.close();

  await page.screenshot({path:'artifacts/eldoria-smoke.png',fullPage:true}).catch(()=>{});
  console.log('PASS: game loads; creator, Dev Console, safe report and opt-in tree texture preview work');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
