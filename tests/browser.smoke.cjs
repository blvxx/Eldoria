const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  const defaultTreeAssetRequests=[],defaultBiomeAssetRequests=[],defaultDungeonAssetRequests=[],defaultDungeonPropsAssetRequests=[],defaultDungeonArcaneAssetRequests=[],defaultDungeonTreasureAssetRequests=[];
  page.on('request',req=>{
   if(req.url().includes('/assets/textures/tree-preview/'))defaultTreeAssetRequests.push(req.url());
   if(req.url().includes('/assets/textures/biome-preview/'))defaultBiomeAssetRequests.push(req.url());
   if(req.url().includes('/assets/textures/dungeon-preview/'))defaultDungeonAssetRequests.push(req.url());
   if(req.url().includes('/assets/textures/dungeon-props-preview/'))defaultDungeonPropsAssetRequests.push(req.url());
   if(req.url().includes('/assets/textures/dungeon-arcane-preview/'))defaultDungeonArcaneAssetRequests.push(req.url());
   if(req.url().includes('/assets/textures/dungeon-interactables-preview/'))defaultDungeonTreasureAssetRequests.push(req.url());
  });
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const response=await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  if(!response||!response.ok())throw new Error('Game page failed to load');
  const defaultParallaxPreview=await page.evaluate(()=>window.ELDORIA_PARALLAX_PREVIEW);
  if(!defaultParallaxPreview||defaultParallaxPreview.enabled)throw new Error('Stage 23 must remain disabled in the default game session');
   const defaultSettlementPreview=await page.evaluate(()=>window.ELDORIA_SETTLEMENT_DETAIL_PREVIEW);
   if(!defaultSettlementPreview||defaultSettlementPreview.enabled)throw new Error('Stage 24 must remain disabled in the default game session');
  await page.waitForTimeout(1000);
  if(defaultTreeAssetRequests.length)throw new Error('Tree preview assets were requested without ?assetPreview=1');
  if(defaultBiomeAssetRequests.length)throw new Error('Biome detail assets were requested without ?biomeDetailPreview=1');
  if(defaultDungeonAssetRequests.length)throw new Error('Dungeon preview assets were requested without ?dungeonAssetPreview=1');
  if(defaultDungeonPropsAssetRequests.length)throw new Error('Dungeon wall props preview assets were requested without ?dungeonPropsPreview=1');
  if(defaultDungeonArcaneAssetRequests.length)throw new Error('Arcane dungeon props preview assets were requested without ?dungeonArcanePreview=1');
  if(defaultDungeonTreasureAssetRequests.length)throw new Error('Dungeon treasure/portal preview assets were requested without ?dungeonTreasurePreview=1');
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
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/tree-preview/')&&args.length>=8){
     const m=this.getTransform(),dx=args[4],dy=args[5],dw=args[6],dh=args[7];
     const corners=[
      [dx,dy],[dx+dw,dy],[dx,dy+dh],[dx+dw,dy+dh]
     ].map(([x,y])=>({x:m.a*x+m.c*y+m.e,y:m.b*x+m.d*y+m.f}));
     const xs=corners.map(p=>p.x),ys=corners.map(p=>p.y);
     window.__eldoriaPreviewDrawCalls.push({
      url:image.src,sx:args[0],sy:args[1],sw:args[2],sh:args[3],alpha:this.globalAlpha,
      screen:{left:Math.min(...xs),top:Math.min(...ys),right:Math.max(...xs),bottom:Math.max(...ys)}
     });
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
   const anchors=trees.filter(t=>t.kind==='oak');
   let best=null,bestScore=-1;
   for(const anchor of anchors){
    state.player.x=anchor.x;state.player.y=anchor.y;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    const camera={x:state.camera.x,y:state.camera.y};
    const project=t=>({
     x:W/2+CAMERA_ZOOM*(t.x-W/2-camera.x),
     y:H/2+CAMERA_ZOOM*(t.y-H/2-camera.y)
    });
    // Count only tree bases projected into the unobstructed central play area.
    const visible=trees.filter(t=>{
     const p=project(t);
     return p.x>360&&p.x<1010&&p.y>180&&p.y<585;
    });
    const actors=[state.player,...(state.zone?.npcs||[]),...(state.zone?.enemies||[]),...(state.allies||[])];
    const hidesActor=t=>actors.some(a=>a&&!a.dead&&a.alive!==false&&a.x!=null&&a.y!=null&&
     Math.abs(a.x-t.x)<39*t.s&&a.y<t.y+3*t.s&&a.y>t.y-104*t.s);
    const clearOaks=visible.filter(t=>t.kind==='oak'&&!hidesActor(t));
    const clearPines=visible.filter(t=>t.kind==='pine'&&!hidesActor(t));
    const score=Math.min(clearOaks.length,clearPines.length)*100+clearOaks.length+clearPines.length;
    if(clearOaks.length&&clearPines.length&&score>bestScore){
     bestScore=score;
     best={x:anchor.x,y:anchor.y,oaks:clearOaks.length,conifers:clearPines.length,visibleTrees:visible.length,camera};
    }
   }
   if(!best)return {available:false,treeCount:trees.length,oakAnchors:anchors.length};
   state.player.x=best.x;state.player.y=best.y;
   state.player.vx=0;state.player.vy=0;
   snapCamera();
   window.__eldoriaPreviewDrawCalls.length=0;
   return {available:true,...best};
  });
  if(!forestTarget.available)throw new Error('No mixed oak/conifer cluster was found inside the visible forest frame: '+JSON.stringify(forestTarget));
  await treePreviewPage.waitForTimeout(900);
  const previewDrawCounts=await treePreviewPage.evaluate(()=>{
   const inClearFrame=c=>{
    const b=c.screen;
    return b&&b.right>360&&b.left<1010&&b.bottom>180&&b.top<585;
   };
   const calls=window.__eldoriaPreviewDrawCalls.filter(inClearFrame);
   return {
    oak:calls.filter(c=>c.url.includes('broadleaf-atlas.webp')&&c.sx<304&&c.alpha>0.8).length,
    oakFaded:calls.filter(c=>c.url.includes('broadleaf-atlas.webp')&&c.sx<304&&c.alpha<=0.8).length,
    dead:calls.filter(c=>c.url.includes('broadleaf-atlas.webp')&&c.sx===304).length,
    conifers:calls.filter(c=>c.url.includes('conifers-atlas.webp')&&c.alpha>0.8).length
   };
  });
  if(previewDrawCounts.oak===0||previewDrawCounts.conifers===0)throw new Error('Both broadleaf and conifer sprites must be drawn inside the visible forest frame: '+JSON.stringify({forestTarget,previewDrawCounts}));
  await treePreviewPage.screenshot({path:'artifacts/tree-texture-preview-world.png',fullPage:true});
  console.log('Stage 15 forest preview:',JSON.stringify({forestTarget,previewDrawCounts}));
  await treePreviewPage.close();

  // Stage 16 — exercise biome-specific ground details in all three overworld maps.
  const biomePage=await browser.newPage(),biomeErrors=[];
  await biomePage.addInitScript(()=>{
   window.__eldoriaBiomeDetailDraws=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/biome-preview/')&&args.length>=8){
     window.__eldoriaBiomeDetailDraws.push({url:image.src,sx:args[0],sy:args[1]});
    }
    return original.call(this,image,...args);
   };
  });
  biomePage.on('pageerror',e=>biomeErrors.push(e.message));
  biomePage.on('console',m=>{if(m.type()==='error')biomeErrors.push(m.text())});
  const biomeResponse=await biomePage.goto('http://127.0.0.1:4173/?assetPreview=1&biomeDetailPreview=1',{waitUntil:'domcontentloaded'});
  if(!biomeResponse||!biomeResponse.ok())throw new Error('Biome detail preview URL failed to load');
  await biomePage.waitForFunction(()=>window.ELDORIA_BIOME_DETAIL_PREVIEW&&window.ELDORIA_BIOME_DETAIL_PREVIEW.ready,null,{timeout:5000});
  const biomeAssets=await biomePage.evaluate(()=>{
   const p=window.ELDORIA_BIOME_DETAIL_PREVIEW;
   return {
    flora:p.floraLoaded&&[p.flora.naturalWidth,p.flora.naturalHeight],
    rocks:p.rocksLoaded&&[p.rocks.naturalWidth,p.rocks.naturalHeight],
    shore:p.shoreLoaded&&[p.shore.naturalWidth,p.shore.naturalHeight]
   };
  });
  if(JSON.stringify(biomeAssets.flora)!==JSON.stringify([256,64]))throw new Error('Unexpected flora atlas dimensions: '+JSON.stringify(biomeAssets));
  if(JSON.stringify(biomeAssets.rocks)!==JSON.stringify([128,48]))throw new Error('Unexpected rocks atlas dimensions: '+JSON.stringify(biomeAssets));
  if(JSON.stringify(biomeAssets.shore)!==JSON.stringify([64,64]))throw new Error('Unexpected shoreline sprite dimensions: '+JSON.stringify(biomeAssets));
  if(biomeErrors.length)throw new Error(biomeErrors.join('\\n'));
  await biomePage.locator('#playerName').fill('Stage16 QA');
  await biomePage.locator('#startBtn').click();
  await biomePage.locator('#game').waitFor({state:'visible',timeout:5000});
  await biomePage.waitForTimeout(500);
  if(await biomePage.locator('#modal').evaluate(el=>el.classList.contains('open'))) await biomePage.keyboard.press('Escape');
  const biomeScenes=[
   {id:'main',x:2250,y:1000,expected:'flora'},
   {id:'swamp',x:2560,y:450,expected:'shore'},
   {id:'ash',x:1050,y:400,expected:'ash'}
  ];
  for(const scene of biomeScenes){
   await biomePage.evaluate(({id,x,y})=>{
    switchMap(id,x,y);
    state.world.enemies=[];
    state.world.npcs=[];
    state.player.x=x;state.player.y=y;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaBiomeDetailDraws.length=0;
   },scene);
   await biomePage.waitForTimeout(550);
   const counts=await biomePage.evaluate(()=>{
    const calls=window.__eldoriaBiomeDetailDraws;
    return {
     flora:calls.filter(c=>c.url.includes('ground-flora-atlas.webp')).length,
     rocks:calls.filter(c=>c.url.includes('ground-rocks-atlas.webp')).length,
     shore:calls.filter(c=>c.url.includes('shore-rock.webp')).length
    };
   });
   if(scene.expected==='ash'){
    if(counts.flora===0||counts.rocks===0)throw new Error('Stage 16 ash scene must draw dry flora and rocks: '+JSON.stringify(counts));
   }else if(counts[scene.expected]===0)throw new Error('Stage 16 '+scene.id+' scene did not draw expected '+scene.expected+' details: '+JSON.stringify(counts));
   await biomePage.screenshot({path:'artifacts/biome-details-'+scene.id+'.png',fullPage:true});
   console.log('Stage 16 biome detail scene:',JSON.stringify({id:scene.id,counts}));
  }
  await biomePage.close();


  // Stage 17 — render the real dungeon floor and wall cells for all four dungeons.
  const dungeonPreviewPage=await browser.newPage(),dungeonPreviewErrors=[];
  await dungeonPreviewPage.addInitScript(()=>{
   window.__eldoriaDungeonPreviewDraws=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/dungeon-preview/')&&args.length>=8){
     window.__eldoriaDungeonPreviewDraws.push({url:image.src,sx:args[0],sy:args[1],sw:args[2],sh:args[3]});
    }
    return original.call(this,image,...args);
   };
  });
  dungeonPreviewPage.on('pageerror',e=>dungeonPreviewErrors.push(e.message));
  dungeonPreviewPage.on('console',m=>{if(m.type()==='error')dungeonPreviewErrors.push(m.text())});
  const dungeonPreviewResponse=await dungeonPreviewPage.goto('http://127.0.0.1:4173/?dungeonAssetPreview=1',{waitUntil:'domcontentloaded'});
  if(!dungeonPreviewResponse||!dungeonPreviewResponse.ok())throw new Error('Dungeon preview URL failed to load');
  await dungeonPreviewPage.waitForFunction(()=>window.ELDORIA_DUNGEON_TEXTURE_PREVIEW&&window.ELDORIA_DUNGEON_TEXTURE_PREVIEW.ready,null,{timeout:5000});
  const dungeonAtlas=await dungeonPreviewPage.evaluate(()=>{
   const p=window.ELDORIA_DUNGEON_TEXTURE_PREVIEW;
   return {loaded:p.loaded,width:p.atlas&&p.atlas.naturalWidth,height:p.atlas&&p.atlas.naturalHeight};
  });
  if(!dungeonAtlas.loaded||dungeonAtlas.width!==96||dungeonAtlas.height!==192)throw new Error('Unexpected Stage 17 atlas dimensions/load state: '+JSON.stringify(dungeonAtlas));
  await dungeonPreviewPage.locator('#playerName').fill('Stage17 QA');
  await dungeonPreviewPage.locator('#startBtn').click();
  await dungeonPreviewPage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dungeonPreviewPage.waitForTimeout(500);
  if(await dungeonPreviewPage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dungeonPreviewPage.keyboard.press('Escape');
  const dungeonScenes=[
   {id:'goblinCave',theme:'cave',row:0},
   {id:'crypt',theme:'crypt',row:64},
   {id:'dragonLair',theme:'lava',row:128},
   {id:'ashenVault',theme:'lava',row:128}
  ];
  for(const scene of dungeonScenes){
   await dungeonPreviewPage.evaluate(({id})=>{
    enterDungeon(id,'normal');
    state.player.x=state.dungeon.spawn.x;state.player.y=state.dungeon.spawn.y;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaDungeonPreviewDraws.length=0;
   },scene);
   await dungeonPreviewPage.waitForTimeout(500);
   const counts=await dungeonPreviewPage.evaluate(row=>{
    const draws=window.__eldoriaDungeonPreviewDraws;
    return {
     floor:draws.filter(d=>d.sy===row&&d.sw===32&&d.sh===32).length,
     wall:draws.filter(d=>d.sy===row+32&&d.sw===32&&d.sh===32).length
    };
   },scene.row);
   if(!counts.floor||!counts.wall)throw new Error('Stage 17 '+scene.id+' did not draw both floor and wall atlas rows: '+JSON.stringify(counts));
   await dungeonPreviewPage.screenshot({path:'artifacts/dungeon-preview-'+scene.id+'.png',fullPage:true});
   console.log('Stage 17 dungeon preview:',JSON.stringify({id:scene.id,theme:scene.theme,counts}));
  }
  if(dungeonPreviewErrors.length)throw new Error(dungeonPreviewErrors.join('\\n'));
  await dungeonPreviewPage.close();


  // Stage 18 — draw optional hanging banners and a weapon rack on real dungeon walls.
  const dungeonPropsPage=await browser.newPage(),dungeonPropsErrors=[];
  await dungeonPropsPage.addInitScript(()=>{
   window.__eldoriaDungeonPropsDraws=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/dungeon-props-preview/')&&args.length>=8){
     window.__eldoriaDungeonPropsDraws.push({sx:args[0],sy:args[1],sw:args[2],sh:args[3]});
    }
    return original.call(this,image,...args);
   };
  });
  dungeonPropsPage.on('pageerror',e=>dungeonPropsErrors.push(e.message));
  dungeonPropsPage.on('console',m=>{if(m.type()==='error')dungeonPropsErrors.push(m.text())});
  const dungeonPropsResponse=await dungeonPropsPage.goto('http://127.0.0.1:4173/?dungeonAssetPreview=1&dungeonPropsPreview=1',{waitUntil:'domcontentloaded'});
  if(!dungeonPropsResponse||!dungeonPropsResponse.ok())throw new Error('Dungeon wall props preview URL failed to load');
  await dungeonPropsPage.waitForFunction(()=>window.ELDORIA_DUNGEON_PROPS_PREVIEW&&window.ELDORIA_DUNGEON_PROPS_PREVIEW.ready,null,{timeout:5000});
  const dungeonPropsAtlas=await dungeonPropsPage.evaluate(()=>{
   const p=window.ELDORIA_DUNGEON_PROPS_PREVIEW;
   return {loaded:p.loaded,width:p.atlas&&p.atlas.naturalWidth,height:p.atlas&&p.atlas.naturalHeight};
  });
  if(!dungeonPropsAtlas.loaded||dungeonPropsAtlas.width!==256||dungeonPropsAtlas.height!==32)throw new Error('Unexpected Stage 18 props atlas dimensions/load state: '+JSON.stringify(dungeonPropsAtlas));
  await dungeonPropsPage.locator('#playerName').fill('Stage18 QA');
  await dungeonPropsPage.locator('#startBtn').click();
  await dungeonPropsPage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dungeonPropsPage.waitForTimeout(500);
  if(await dungeonPropsPage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dungeonPropsPage.keyboard.press('Escape');
  const dungeonPropsScenes=[{id:'goblinCave'},{id:'crypt'},{id:'dragonLair'},{id:'ashenVault'}];
  for(const scene of dungeonPropsScenes){
   await dungeonPropsPage.evaluate(({id})=>{
    enterDungeon(id,'normal');
    const wallRoom=state.dungeon.rooms[0];
    state.dungeon.enemies=[];
    state.player.x=wallRoom.cx*TS+32;state.player.y=wallRoom.cy*TS+32;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaDungeonPropsDraws.length=0;
   },scene);
   await dungeonPropsPage.waitForTimeout(500);
   const counts=await dungeonPropsPage.evaluate(()=>{
    const draws=window.__eldoriaDungeonPropsDraws;
    return {
     banners:draws.filter(d=>d.sw===10&&d.sh===21).length,
     weaponRacks:draws.filter(d=>d.sx===197&&d.sw===54&&d.sh===22).length
    };
   });
   if(!counts.banners)throw new Error('Stage 18 '+scene.id+' did not draw a banner on a real wall: '+JSON.stringify(counts));
   if(!counts.weaponRacks)throw new Error('Stage 18 '+scene.id+' did not draw a weapon rack on a real wall: '+JSON.stringify(counts));
   await dungeonPropsPage.screenshot({path:'artifacts/dungeon-props-'+scene.id+'.png',fullPage:true});
   console.log('Stage 18 dungeon wall props:',JSON.stringify({id:scene.id,counts}));
  }
  if(dungeonPropsErrors.length)throw new Error(dungeonPropsErrors.join('\\n'));
  await dungeonPropsPage.close();


  // Stage 19 — verify actual arcane shelves and floor props in all four real dungeons.
  const dungeonArcanePage=await browser.newPage(),dungeonArcaneErrors=[];
  await dungeonArcanePage.addInitScript(()=>{
   window.__eldoriaDungeonArcaneDraws=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/dungeon-arcane-preview/')&&args.length>=8){
     window.__eldoriaDungeonArcaneDraws.push({sx:args[0],sy:args[1],sw:args[2],sh:args[3]});
    }
    return original.call(this,image,...args);
   };
  });
  dungeonArcanePage.on('pageerror',e=>dungeonArcaneErrors.push(e.message));
  dungeonArcanePage.on('console',m=>{if(m.type()==='error')dungeonArcaneErrors.push(m.text())});
  const dungeonArcaneResponse=await dungeonArcanePage.goto('http://127.0.0.1:4173/?dungeonAssetPreview=1&dungeonPropsPreview=1&dungeonArcanePreview=1',{waitUntil:'domcontentloaded'});
  if(!dungeonArcaneResponse||!dungeonArcaneResponse.ok())throw new Error('Arcane dungeon props preview URL failed to load');
  await dungeonArcanePage.waitForFunction(()=>window.ELDORIA_DUNGEON_ARCANE_PREVIEW&&window.ELDORIA_DUNGEON_ARCANE_PREVIEW.ready,null,{timeout:5000});
  const dungeonArcaneAtlas=await dungeonArcanePage.evaluate(()=>{
   const p=window.ELDORIA_DUNGEON_ARCANE_PREVIEW;
   return {loaded:p.loaded,width:p.atlas&&p.atlas.naturalWidth,height:p.atlas&&p.atlas.naturalHeight};
  });
  if(!dungeonArcaneAtlas.loaded||dungeonArcaneAtlas.width!==128||dungeonArcaneAtlas.height!==96)throw new Error('Unexpected Stage 19 arcane atlas dimensions/load state: '+JSON.stringify(dungeonArcaneAtlas));
  await dungeonArcanePage.locator('#playerName').fill('Stage19 QA');
  await dungeonArcanePage.locator('#startBtn').click();
  await dungeonArcanePage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dungeonArcanePage.waitForTimeout(500);
  if(await dungeonArcanePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dungeonArcanePage.keyboard.press('Escape');
  const dungeonArcaneScenes=[{id:'goblinCave'},{id:'crypt'},{id:'dragonLair'},{id:'ashenVault'}];
  for(const scene of dungeonArcaneScenes){
   await dungeonArcanePage.evaluate(({id})=>{
    enterDungeon(id,'normal');
    const room=state.dungeon.rooms[1];
    state.dungeon.enemies=[];
    state.player.x=room.cx*TS+32;state.player.y=room.cy*TS+32;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaDungeonArcaneDraws.length=0;
   },scene);
   await dungeonArcanePage.waitForTimeout(500);
   const counts=await dungeonArcanePage.evaluate(()=>{
    const draws=window.__eldoriaDungeonArcaneDraws;
    return {
     shelves:draws.filter(d=>d.sy===64&&(d.sx===32||d.sx===64)&&d.sw===32&&d.sh===32).length,
     floorProps:draws.filter(d=>!(d.sy===64&&(d.sx===32||d.sx===64))&&d.sw===32&&d.sh===32).length
    };
   });
   if(!counts.shelves)throw new Error('Stage 19 '+scene.id+' did not draw an alchemy shelf on a real wall: '+JSON.stringify(counts));
   if(!counts.floorProps)throw new Error('Stage 19 '+scene.id+' did not draw book/potion floor props: '+JSON.stringify(counts));
   await dungeonArcanePage.screenshot({path:'artifacts/dungeon-arcane-'+scene.id+'.png',fullPage:true});
   console.log('Stage 19 dungeon arcane props:',JSON.stringify({id:scene.id,counts}));
  }
  if(dungeonArcaneErrors.length)throw new Error(dungeonArcaneErrors.join('\\n'));
  await dungeonArcanePage.close();



  // Stage 20 — verify theme-specific dungeon portals and all three chest states.
  const dungeonTreasurePage=await browser.newPage(),dungeonTreasureErrors=[];
  await dungeonTreasurePage.addInitScript(()=>{
   window.__eldoriaDungeonTreasureDraws=[];
   const original=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
    if(image&&typeof image.src==='string'&&image.src.includes('/assets/textures/dungeon-interactables-preview/')&&args.length>=8){
     window.__eldoriaDungeonTreasureDraws.push({sx:args[0],sy:args[1],sw:args[2],sh:args[3],dx:args[4],dy:args[5],dw:args[6],dh:args[7]});
    }
    return original.call(this,image,...args);
   };
  });
  dungeonTreasurePage.on('pageerror',e=>dungeonTreasureErrors.push(e.message));
  dungeonTreasurePage.on('console',m=>{if(m.type()==='error')dungeonTreasureErrors.push(m.text())});
  const dungeonTreasureResponse=await dungeonTreasurePage.goto('http://127.0.0.1:4173/?dungeonAssetPreview=1&dungeonPropsPreview=1&dungeonArcanePreview=1&dungeonTreasurePreview=1',{waitUntil:'domcontentloaded'});
  if(!dungeonTreasureResponse||!dungeonTreasureResponse.ok())throw new Error('Dungeon treasure/portal preview URL failed to load');
  await dungeonTreasurePage.waitForFunction(()=>window.ELDORIA_DUNGEON_TREASURE_PREVIEW&&window.ELDORIA_DUNGEON_TREASURE_PREVIEW.ready,null,{timeout:5000});
  const dungeonTreasureAtlas=await dungeonTreasurePage.evaluate(()=>{
   const p=window.ELDORIA_DUNGEON_TREASURE_PREVIEW;
   return {loaded:p.loaded,width:p.atlas&&p.atlas.naturalWidth,height:p.atlas&&p.atlas.naturalHeight};
  });
  if(!dungeonTreasureAtlas.loaded||dungeonTreasureAtlas.width!==256||dungeonTreasureAtlas.height!==96)throw new Error('Unexpected Stage 20 atlas dimensions/load state: '+JSON.stringify(dungeonTreasureAtlas));
  await dungeonTreasurePage.locator('#playerName').fill('Stage20 QA');
  await dungeonTreasurePage.locator('#startBtn').click();
  await dungeonTreasurePage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dungeonTreasurePage.waitForTimeout(500);
  if(await dungeonTreasurePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dungeonTreasurePage.keyboard.press('Escape');
  const dungeonTreasureScenes=[{id:'goblinCave',portalX:96},{id:'crypt',portalX:48},{id:'dragonLair',portalX:0},{id:'ashenVault',portalX:0}];
  for(const scene of dungeonTreasureScenes){
   await dungeonTreasurePage.evaluate(({id})=>{
    enterDungeon(id,'normal');
    state.dungeon.enemies=[];
    const portal=state.dungeon.portals[0];
    state.player.x=portal.x;state.player.y=portal.y;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaDungeonTreasureDraws.length=0;
   },scene);
   await dungeonTreasurePage.waitForTimeout(500);
   const portalDraws=await dungeonTreasurePage.evaluate(()=>window.__eldoriaDungeonTreasureDraws.filter(d=>d.sw===48&&d.sh===64));
   if(!portalDraws.some(d=>d.sx===scene.portalX))throw new Error('Stage 20 '+scene.id+' did not draw the correct portal theme '+scene.portalX+': '+JSON.stringify(portalDraws));
   await dungeonTreasurePage.screenshot({path:'artifacts/dungeon-treasure-'+scene.id+'-portal.png',fullPage:true});
   const chestState=await dungeonTreasurePage.evaluate(()=>{
    const z=state.dungeon,room=z.rooms[1]||z.rooms[0],chest=z.chests[0];
    chest.x=room.cx*TS+32;chest.y=room.cy*TS+32;chest.rich=true;chest.opened=false;
    state.player.x=chest.x;state.player.y=chest.y+76;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__eldoriaDungeonTreasureDraws.length=0;
    return {x:chest.x,y:chest.y};
   });
   await dungeonTreasurePage.waitForTimeout(500);
   let chestDraws=await dungeonTreasurePage.evaluate(()=>window.__eldoriaDungeonTreasureDraws.filter(d=>d.sw===32&&d.sh===32));
   if(!chestDraws.some(d=>d.sx===224))throw new Error('Stage 20 '+scene.id+' did not draw a closed reinforced chest: '+JSON.stringify(chestDraws));
   const closedChestDrawn=chestDraws.some(d=>d.sx===224);
   await dungeonTreasurePage.screenshot({path:'artifacts/dungeon-treasure-'+scene.id+'-closed-chest.png',fullPage:true});
   await dungeonTreasurePage.evaluate(()=>{
    state.dungeon.chests[0].opened=true;
    window.__eldoriaDungeonTreasureDraws.length=0;
   });
   await dungeonTreasurePage.waitForTimeout(500);
   chestDraws=await dungeonTreasurePage.evaluate(()=>window.__eldoriaDungeonTreasureDraws.filter(d=>d.sw===32&&d.sh===32));
   if(!chestDraws.some(d=>d.sx===160))throw new Error('Stage 20 '+scene.id+' did not draw an opened chest: '+JSON.stringify(chestDraws));
   if(scene.id==='goblinCave')await dungeonTreasurePage.screenshot({path:'artifacts/dungeon-treasure-open-chest.png',fullPage:true});
   console.log('Stage 20 dungeon treasure/portal draws:',JSON.stringify({id:scene.id,portalX:scene.portalX,closedChest:closedChestDrawn,openedChest:chestDraws.some(d=>d.sx===160),chestState}));
  }
  if(dungeonTreasureErrors.length)throw new Error(dungeonTreasureErrors.join('\\n'));
  await dungeonTreasurePage.close();

  
  // Stage 21 — verify procedural atmosphere rendering in all four real dungeons.
  const dungeonAtmospherePage=await browser.newPage(),dungeonAtmosphereErrors=[];
  await dungeonAtmospherePage.addInitScript(()=>{
   window.__stage21AtmosphereFills=[];
   const original=CanvasRenderingContext2D.prototype.fillRect;
   CanvasRenderingContext2D.prototype.fillRect=function(...args){
    const value=String(this.fillStyle||'');
    if(this.canvas&&this.canvas.id==='canvas'&&/27,\s*71,\s*68|48,\s*57,\s*102|105,\s*49,\s*28/.test(value)){
     window.__stage21AtmosphereFills.push(value);
    }
    return original.apply(this,args);
   };
  });
  dungeonAtmospherePage.on('pageerror',e=>dungeonAtmosphereErrors.push(e.message));
  dungeonAtmospherePage.on('console',m=>{if(m.type()==='error')dungeonAtmosphereErrors.push(m.text())});
  const dungeonAtmosphereResponse=await dungeonAtmospherePage.goto('http://127.0.0.1:4173/?dungeonAtmospherePreview=1',{waitUntil:'domcontentloaded'});
  if(!dungeonAtmosphereResponse||!dungeonAtmosphereResponse.ok())throw new Error('Dungeon atmosphere preview URL failed to load');
  const atmosphereFlag=await dungeonAtmospherePage.evaluate(()=>!!(window.ELDORIA_DUNGEON_ATMOSPHERE_PREVIEW&&window.ELDORIA_DUNGEON_ATMOSPHERE_PREVIEW.enabled));
  if(!atmosphereFlag)throw new Error('Stage 21 opt-in atmosphere flag was not enabled');
  await dungeonAtmospherePage.locator('#playerName').fill('Stage21 QA');
  await dungeonAtmospherePage.locator('#startBtn').click();
  await dungeonAtmospherePage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dungeonAtmospherePage.waitForTimeout(500);
  if(await dungeonAtmospherePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dungeonAtmospherePage.keyboard.press('Escape');
  const dungeonAtmosphereScenes=[
   {id:'goblinCave',rgb:'27,71,68'},
   {id:'crypt',rgb:'48,57,102'},
   {id:'dragonLair',rgb:'105,49,28'},
   {id:'ashenVault',rgb:'105,49,28'}
  ];
  for(const scene of dungeonAtmosphereScenes){
   await dungeonAtmospherePage.evaluate(({id})=>{
    enterDungeon(id,'normal');
    state.dungeon.enemies=[];
    state.player.x=state.dungeon.spawn.x;state.player.y=state.dungeon.spawn.y;
    state.player.vx=0;state.player.vy=0;
    snapCamera();
    window.__stage21AtmosphereFills.length=0;
   },scene);
   await dungeonAtmospherePage.waitForTimeout(450);
   const fills=await dungeonAtmospherePage.evaluate(()=>window.__stage21AtmosphereFills.slice());
   if(!fills.some(value=>value.replace(/\s+/g,'').includes(scene.rgb)))throw new Error('Stage 21 '+scene.id+' did not draw its expected theme wash '+scene.rgb+': '+JSON.stringify(fills.slice(0,8)));
   await dungeonAtmospherePage.screenshot({path:'artifacts/dungeon-atmosphere-'+scene.id+'.png',fullPage:true});
   console.log('Stage 21 dungeon atmosphere:',JSON.stringify({id:scene.id,palette:scene.rgb,draws:fills.length}));
  }
  if(dungeonAtmosphereErrors.length)throw new Error(dungeonAtmosphereErrors.join('\n'));
  await dungeonAtmospherePage.close();


  // Stage 22 — verify live, bounded colored lighting for torches, magic props and volcanic tiles.
  const dynamicLightingPage=await browser.newPage(),dynamicLightingErrors=[];
  dynamicLightingPage.on('pageerror',e=>dynamicLightingErrors.push(e.message));
  dynamicLightingPage.on('console',m=>{if(m.type()==='error')dynamicLightingErrors.push(m.text())});
  const dynamicLightingResponse=await dynamicLightingPage.goto('http://127.0.0.1:4173/?dynamicLightingPreview=1',{waitUntil:'domcontentloaded'});
  if(!dynamicLightingResponse||!dynamicLightingResponse.ok())throw new Error('Stage 22 dynamic lighting preview URL failed to load');
  const lightingFlag=await dynamicLightingPage.evaluate(()=>!!(window.ELDORIA_DYNAMIC_LIGHTING_PREVIEW&&window.ELDORIA_DYNAMIC_LIGHTING_PREVIEW.enabled));
  if(!lightingFlag)throw new Error('Stage 22 dynamic lighting preview flag was not enabled');
  await dynamicLightingPage.locator('#playerName').fill('Stage22 QA');
  await dynamicLightingPage.locator('#startBtn').click();
  await dynamicLightingPage.locator('#game').waitFor({state:'visible',timeout:5000});
  await dynamicLightingPage.waitForTimeout(500);
  if(await dynamicLightingPage.locator('#modal').evaluate(el=>el.classList.contains('open')))await dynamicLightingPage.keyboard.press('Escape');
  const stage22DungeonScenes=[{id:'goblinCave',expect:'torchLights'},{id:'crypt',expect:'torchLights'},{id:'dragonLair',expect:'crystalLights'}];
  for(const scene of stage22DungeonScenes){
   await dynamicLightingPage.evaluate(({id})=>{
    enterDungeon(id,'normal');state.dungeon.enemies=[];
    if(id==='dragonLair'){
     let crystal=(state.dungeon.decor||[]).find(d=>d.type==='crystal');
     if(!crystal){const room=state.dungeon.rooms[0];crystal={x:room.cx*TS+24,y:room.cy*TS+24,type:'crystal'};state.dungeon.decor.push(crystal);}
     state.player.x=crystal.x;state.player.y=crystal.y+48;
    }else{const torch=(state.dungeon.torches||[])[0];if(!torch)throw new Error('Stage 22 '+id+' dungeon is missing its existing torch fixture');state.player.x=torch.x+56;state.player.y=torch.y+88;}
    state.player.vx=0;state.player.vy=0;snapCamera();
   },scene);
   await dynamicLightingPage.waitForTimeout(450);
   const stats=await dynamicLightingPage.evaluate(()=>({...window.ELDORIA_DYNAMIC_LIGHTING_PREVIEW.stats}));
   if(stats.coloredLights<1)throw new Error('Stage 22 '+scene.id+' did not compose colored light accents: '+JSON.stringify(stats));
   if(stats.coloredLights>20)throw new Error('Stage 22 exceeded the per-frame colored-light cap: '+JSON.stringify(stats));
   if(stats[scene.expect]<1)throw new Error('Stage 22 '+scene.id+' did not report its expected light sources '+scene.expect+': '+JSON.stringify(stats));
   await dynamicLightingPage.screenshot({path:'artifacts/dynamic-lighting-'+scene.id+'.png',fullPage:true});
   console.log('Stage 22 dungeon light pass:',JSON.stringify({id:scene.id,stats}));
  }
  const ashLava=await dynamicLightingPage.evaluate(()=>{
   switchMap('ash',1050,400);const z=state.zone;let target=null,best=Infinity;
   for(let r=0;r<z.rows;r++)for(let c=0;c<z.cols;c++){if(z.tiles[r*z.cols+c]!==TILE.WATER)continue;const x=c*TS+32,y=r*TS+32,d=Math.hypot(x-1050,y-400);if(d<best){best=d;target={x,y};}}
   if(!target)return {available:false};
   state.player.x=target.x;state.player.y=target.y;state.player.vx=0;state.player.vy=0;snapCamera();
   return {available:true,target,best};
  });
  if(!ashLava.available)throw new Error('Stage 22 expected at least one existing volcanic-water tile in the Ash map');
  await dynamicLightingPage.waitForTimeout(500);
  const ashLightStats=await dynamicLightingPage.evaluate(()=>({...window.ELDORIA_DYNAMIC_LIGHTING_PREVIEW.stats}));
  if(ashLightStats.lavaTileLights<1)throw new Error('Stage 22 Ash map did not add local light to visible lava tiles: '+JSON.stringify({ashLava,ashLightStats}));
  await dynamicLightingPage.screenshot({path:'artifacts/dynamic-lighting-ash-lava.png',fullPage:true});
  if(dynamicLightingErrors.length)throw new Error(dynamicLightingErrors.join('\\n'));
  await dynamicLightingPage.close();

  // Stage 23 — verify distant parallax, biome foreground and bounded volumetric shadows.
  const parallaxPage=await browser.newPage(),parallaxErrors=[];
  parallaxPage.on('pageerror',e=>parallaxErrors.push(e.message));
  parallaxPage.on('console',m=>{if(m.type()==='error')parallaxErrors.push(m.text())});
  const parallaxResponse=await parallaxPage.goto('http://127.0.0.1:4173/?parallaxAtmospherePreview=1',{waitUntil:'domcontentloaded'});
  if(!parallaxResponse||!parallaxResponse.ok())throw new Error('Stage 23 parallax preview URL failed to load');
  const parallaxFlag=await parallaxPage.evaluate(()=>!!(window.ELDORIA_PARALLAX_PREVIEW&&window.ELDORIA_PARALLAX_PREVIEW.enabled));
  if(!parallaxFlag)throw new Error('Stage 23 opt-in parallax flag was not enabled');
  await parallaxPage.locator('#playerName').fill('Stage23 QA');
  await parallaxPage.locator('#startBtn').click();
  await parallaxPage.locator('#game').waitFor({state:'visible',timeout:5000});
  await parallaxPage.waitForTimeout(500);
  if(await parallaxPage.locator('#modal').evaluate(el=>el.classList.contains('open')))await parallaxPage.keyboard.press('Escape');
  for(const biome of ['main','swamp','ash']){
   await parallaxPage.evaluate(id=>{
    if(id!=='main')switchMap(id,1050,400);
    const z=state.zone;let target=null,best=Infinity;
    for(const o of z.solids||[]){if(o.draw!=='tree')continue;const d=Math.hypot(o.x-state.player.x,o.y-state.player.y);if(d<best){best=d;target=o;}}
    if(!target)throw new Error('Stage 23 '+id+' map has no existing tree shadow fixture');
    state.player.x=target.x+Math.max(30,target.s*34);state.player.y=target.y+28;
    state.player.vx=0;state.player.vy=0;snapCamera();
   },biome);
   await parallaxPage.waitForTimeout(500);
   const stats=await parallaxPage.evaluate(()=>({...window.ELDORIA_PARALLAX_PREVIEW.stats}));
   if(stats.backgroundLayers!==2)throw new Error('Stage 23 '+biome+' did not draw both distant parallax layers: '+JSON.stringify(stats));
   if(stats.foregroundLayers!==3)throw new Error('Stage 23 '+biome+' foreground layers were not drawn: '+JSON.stringify(stats));
   if(stats.shadowPasses<1||stats.shadowPasses>28)throw new Error('Stage 23 '+biome+' volumetric shadow count is outside its cap: '+JSON.stringify(stats));
   if(stats.biome!==biome)throw new Error('Stage 23 biome palette mismatch: expected '+biome+', got '+JSON.stringify(stats));
   await parallaxPage.screenshot({path:'artifacts/parallax-atmosphere-'+biome+'.png',fullPage:true});
   console.log('Stage 23 parallax and atmosphere:',JSON.stringify({biome,stats}));
  }
  if(parallaxErrors.length)throw new Error(parallaxErrors.join('\\n'));
  await parallaxPage.close();

   // Stage 24 — verify settlement paving, facades, street lamps and market detailing in all three villages.
   const settlementPage=await browser.newPage(),settlementErrors=[];
   settlementPage.on('pageerror',e=>settlementErrors.push(e.message));
   settlementPage.on('console',m=>{if(m.type()==='error')settlementErrors.push(m.text())});
   const settlementResponse=await settlementPage.goto('http://127.0.0.1:4173/?settlementDetailPreview=1',{waitUntil:'domcontentloaded'});
   if(!settlementResponse||!settlementResponse.ok())throw new Error('Stage 24 settlement preview URL failed to load');
   const settlementFlag=await settlementPage.evaluate(()=>!!(window.ELDORIA_SETTLEMENT_DETAIL_PREVIEW&&window.ELDORIA_SETTLEMENT_DETAIL_PREVIEW.enabled));
   if(!settlementFlag)throw new Error('Stage 24 opt-in settlement flag was not enabled');
   await settlementPage.locator('#playerName').fill('Stage24 QA');
   await settlementPage.locator('#startBtn').click();
   await settlementPage.locator('#game').waitFor({state:'visible',timeout:5000});
   await settlementPage.waitForTimeout(500);
   if(await settlementPage.locator('#modal').evaluate(el=>el.classList.contains('open')))await settlementPage.keyboard.press('Escape');
   for(const biome of ['main','swamp','ash']){
    await settlementPage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};
     switchMap(id,destination.x,destination.y);
     const z=state.zone;state.player.x=z.village.cx+36;state.player.y=z.village.cy+28;
     state.player.vx=0;state.player.vy=0;snapCamera();
    },biome);
    await settlementPage.waitForTimeout(500);
    const stats=await settlementPage.evaluate(()=>({...window.ELDORIA_SETTLEMENT_DETAIL_PREVIEW.stats}));
    if(stats.biome!==biome)throw new Error('Stage 24 '+biome+' palette mismatch: '+JSON.stringify(stats));
    if(stats.groundCells<8)throw new Error('Stage 24 '+biome+' did not render settlement plaza detailing: '+JSON.stringify(stats));
    if(stats.houseDetails<2)throw new Error('Stage 24 '+biome+' did not render enough existing house facades: '+JSON.stringify(stats));
    if(stats.streetLamps<3)throw new Error('Stage 24 '+biome+' did not restyle existing settlement torches as street lamps: '+JSON.stringify(stats));
    if(stats.stallDetails<1)throw new Error('Stage 24 '+biome+' did not decorate its existing market stall: '+JSON.stringify(stats));
    await settlementPage.screenshot({path:'artifacts/settlement-details-'+biome+'.png',fullPage:true});
    console.log('Stage 24 settlement detail pass:',JSON.stringify({biome,stats}));
   }
   if(settlementErrors.length)throw new Error(settlementErrors.join('\\n'));
   await settlementPage.close();

   // Stage 25 — verify ambient city life without mutating NPC/world gameplay state.
   const townLifePage=await browser.newPage(),townLifeErrors=[];
   townLifePage.on('pageerror',e=>townLifeErrors.push(e.message));
   townLifePage.on('console',m=>{if(m.type()==='error')townLifeErrors.push(m.text())});
   const townLifeResponse=await townLifePage.goto('http://127.0.0.1:4173/?townLifePreview=1',{waitUntil:'domcontentloaded'});
   if(!townLifeResponse||!townLifeResponse.ok())throw new Error('Stage 25 town-life preview URL failed to load');
   const townLifeFlag=await townLifePage.evaluate(()=>!!(window.ELDORIA_TOWN_LIFE_PREVIEW&&window.ELDORIA_TOWN_LIFE_PREVIEW.enabled));
   if(!townLifeFlag)throw new Error('Stage 25 opt-in town-life flag was not enabled');
   await townLifePage.locator('#playerName').fill('Stage25 QA');
   await townLifePage.locator('#startBtn').click();
   await townLifePage.locator('#game').waitFor({state:'visible',timeout:5000});
   await townLifePage.waitForTimeout(500);
   if(await townLifePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await townLifePage.keyboard.press('Escape');
   for(const biome of ['main','swamp','ash']){
    await townLifePage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};
     switchMap(id,destination.x,destination.y);
     const z=state.zone;state.player.x=z.village.cx+36;state.player.y=z.village.cy+28;
     state.player.vx=0;state.player.vy=0;snapCamera();
    },biome);
    await townLifePage.waitForTimeout(550);
    const result=await townLifePage.evaluate(()=>{
     const stats={...window.ELDORIA_TOWN_LIFE_PREVIEW.stats},z=state.zone;
     const n=z.npcs.find(n=>stage25InsideVillage(n.x,n.y,z));
     if(!n)return {stats,npcUnchanged:false,collectionCounts:[]};
     const before=JSON.stringify(n),counts=[z.npcs.length,z.solids.length,z.torches.length,z.enemies.length];
     drawStage25VillagerLife(n);
     const after=JSON.stringify(n),afterCounts=[z.npcs.length,z.solids.length,z.torches.length,z.enemies.length];
     return {stats,npcUnchanged:before===after,collectionCounts:counts,afterCounts};
    });
    const stats=result.stats;
    if(stats.biome!==biome)throw new Error('Stage 25 '+biome+' town-life palette mismatch: '+JSON.stringify(stats));
    if(stats.smokePuffs<1)throw new Error('Stage 25 '+biome+' did not animate existing chimney smoke: '+JSON.stringify(stats));
    if(stats.villagerActions<1)throw new Error('Stage 25 '+biome+' did not render resident daily-life animation: '+JSON.stringify(stats));
    if(stats.awnings<1)throw new Error('Stage 25 '+biome+' did not animate existing market awning: '+JSON.stringify(stats));
    if(stats.swingingSigns<1)throw new Error('Stage 25 '+biome+' did not animate house signage: '+JSON.stringify(stats));
    if(stats.eventParticles<1)throw new Error('Stage 25 '+biome+' did not render decorative town events: '+JSON.stringify(stats));
    if(!result.npcUnchanged||result.collectionCounts.join(':')!==result.afterCounts.join(':'))throw new Error('Stage 25 '+biome+' visual activity modified NPC/world gameplay state');
    await townLifePage.screenshot({path:'artifacts/town-life-'+biome+'.png',fullPage:true});
    console.log('Stage 25 town-life pass:',JSON.stringify({biome,stats,npcUnchanged:result.npcUnchanged}));
   }
   if(townLifeErrors.length)throw new Error(townLifeErrors.join('\\n'));
   await townLifePage.close();

   // Stage 26 — verify distant world life, existing-road/tree fixtures and every weather mode.
   const worldLifePage=await browser.newPage(),worldLifeErrors=[];
   worldLifePage.on('pageerror',e=>worldLifeErrors.push(e.message));
   worldLifePage.on('console',m=>{if(m.type()==='error')worldLifeErrors.push(m.text())});
   const worldLifeResponse=await worldLifePage.goto('http://127.0.0.1:4173/?worldLifePreview=1',{waitUntil:'domcontentloaded'});
   if(!worldLifeResponse||!worldLifeResponse.ok())throw new Error('Stage 26 world-life preview URL failed to load');
   const worldLifeFlag=await worldLifePage.evaluate(()=>!!(window.ELDORIA_WORLD_LIFE_PREVIEW&&window.ELDORIA_WORLD_LIFE_PREVIEW.enabled));
   if(!worldLifeFlag)throw new Error('Stage 26 opt-in world-life flag was not enabled');
   await worldLifePage.locator('#playerName').fill('Stage26 QA');
   await worldLifePage.locator('#startBtn').click();
   await worldLifePage.locator('#game').waitFor({state:'visible',timeout:5000});
   await worldLifePage.waitForTimeout(500);
   if(await worldLifePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await worldLifePage.keyboard.press('Escape');
   for(const biome of ['main','swamp','ash']){
    await worldLifePage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};switchMap(id,destination.x,destination.y);
     const z=state.zone,trees=(z.solids||[]).filter(o=>o.draw==='tree');let fixture=null,best=Infinity;
     for(let r=1;r<z.rows-1;r++)for(let c=1;c<z.cols-1;c++){
      if(z.tiles[r*z.cols+c]!==TILE.PATH)continue;const x=c*TS+TS/2,y=r*TS+TS/2;
      if(Math.hypot(x-z.village.cx,y-z.village.cy)<330)continue;
      const connected=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>z.tiles[(r+dy)*z.cols+c+dx]===TILE.PATH);if(!connected)continue;
      for(const tree of trees){const separation=Math.hypot(x-tree.x,y-tree.y);if(separation<420||separation>720)continue;const score=Math.abs(separation-560)+Math.abs(Math.hypot(x-z.village.cx,y-z.village.cy)-620);if(score<best){best=score;fixture={road:{x,y},tree:{x:tree.x,y:tree.y},separation};}}
     }
     if(!fixture)throw new Error('Stage 26 '+id+' map lacks a nearby existing road/tree pair');
     state.player.x=(fixture.road.x+fixture.tree.x)/2;state.player.y=(fixture.road.y+fixture.tree.y)/2;state.player.vx=0;state.player.vy=0;snapCamera();return fixture;
    },biome);
    await worldLifePage.waitForTimeout(500);
    const result=await worldLifePage.evaluate(()=>{
     const z=state.zone,p=state.player,preview=window.ELDORIA_WORLD_LIFE_PREVIEW;
     const npcBefore=JSON.stringify(z.npcs),solidCount=z.solids.length,enemyCount=z.enemies.length,tileCount=z.tiles.length;
     const playerBefore=[p.x,p.y,p.vx,p.vy],weatherBefore={...state.weather},view={x0:0,y0:0,x1:z.w,y1:z.h};
     stage26ResetStats(z);drawStage26WorldLife(z,view,()=>true);const worldStats={...preview.stats};const weatherModes={};
     for(const mode of ['clear','rain','fog','storm']){state.weather={...weatherBefore,type:mode};preview.stats.weatherMotes=0;drawStage26WeatherDetails();weatherModes[mode]={type:preview.stats.weatherType,motes:preview.stats.weatherMotes};}
     state.weather=weatherBefore;
     const unchanged=npcBefore===JSON.stringify(z.npcs)&&solidCount===z.solids.length&&enemyCount===z.enemies.length&&tileCount===z.tiles.length&&playerBefore.join(':')===[p.x,p.y,p.vx,p.vy].join(':');
     return {worldStats,weatherModes,unchanged};
    });
    const stats=result.worldStats;if(stats.biome!==biome)throw new Error('Stage 26 '+biome+' biome mismatch: '+JSON.stringify(stats));
    if(stats.roadCells<1||stats.visibleRoadCells<1||stats.distantCaravans!==1)throw new Error('Stage 26 '+biome+' did not draw a distant caravan on an existing path: '+JSON.stringify(stats));
    if(stats.forestTrees<1||stats.birdFlocks!==1||stats.birds!==4)throw new Error('Stage 26 '+biome+' did not draw a flock over existing trees: '+JSON.stringify(stats));
    for(const mode of ['clear','rain','fog','storm'])if(result.weatherModes[mode].type!==mode||result.weatherModes[mode].motes<1)throw new Error('Stage 26 '+biome+' did not cover '+mode+' weather: '+JSON.stringify(result.weatherModes));
    if(!result.unchanged)throw new Error('Stage 26 '+biome+' ambient drawing modified NPCs, world collections, tiles or player motion');
    await worldLifePage.screenshot({path:'artifacts/world-life-'+biome+'.png',fullPage:true});
    console.log('Stage 26 world-life pass:',JSON.stringify({biome,stats,weatherModes:result.weatherModes,gameStateUnchanged:result.unchanged}));
   }
   if(worldLifeErrors.length)throw new Error(worldLifeErrors.join('\\n'));
   await worldLifePage.close();

   // Stage 27 — existing torch halos and tree fireflies only at night.
   const nightLifePage=await browser.newPage(),nightLifeErrors=[];
   nightLifePage.on('pageerror',e=>nightLifeErrors.push(e.message));
   nightLifePage.on('console',m=>{if(m.type()==='error')nightLifeErrors.push(m.text())});
   const nightLifeResponse=await nightLifePage.goto('http://127.0.0.1:4173/?nightLifePreview=1',{waitUntil:'domcontentloaded'});
   if(!nightLifeResponse||!nightLifeResponse.ok())throw new Error('Stage 27 night-life preview URL failed to load');
   const nightLifeFlag=await nightLifePage.evaluate(()=>!!(window.ELDORIA_NIGHT_LIFE_PREVIEW&&window.ELDORIA_NIGHT_LIFE_PREVIEW.enabled));
   if(!nightLifeFlag)throw new Error('Stage 27 opt-in night-life flag was not enabled');
   await nightLifePage.locator('#playerName').fill('Stage27 QA');
   await nightLifePage.locator('#startBtn').click();
   await nightLifePage.locator('#game').waitFor({state:'visible',timeout:5000});
   await nightLifePage.waitForTimeout(500);
   if(await nightLifePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await nightLifePage.keyboard.press('Escape');
   for(const biome of ['main','swamp','ash']){
    const result=await nightLifePage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};switchMap(id,destination.x,destination.y);
     const z=state.zone,p=state.player,torches=(z.torches||[]).filter(o=>o&&Number.isFinite(o.x)&&Number.isFinite(o.y)),trees=(z.solids||[]).filter(o=>o&&o.draw==='tree');
     if(!torches.length||!trees.length)throw new Error('Stage 27 '+id+' requires existing torch and tree fixtures');
     const torch=torches[0];let tree=trees[0],best=Infinity;
     for(const candidate of trees){const d=Math.hypot(candidate.x-torch.x,candidate.y-torch.y);if(d<best){best=d;tree=candidate;}}
     const oldTime=state.timeOfDay,npcBefore=JSON.stringify(z.npcs);
     const arraysBefore=[z.solids.length,z.torches.length,z.enemies.length,z.loot.length,z.chests.length,z.tiles.length];
     const tilesBefore=JSON.stringify(z.tiles),weatherBefore=JSON.stringify(state.weather),playerBefore=[p.x,p.y,p.vx,p.vy];
     const view={x0:0,y0:0,x1:z.w,y1:z.h},vis=()=>true;
     state.timeOfDay=DAY_LEN/2;stage27ResetStats(z);drawStage27NightLife(z,view,vis);const nightStats={...window.ELDORIA_NIGHT_LIFE_PREVIEW.stats};
     state.timeOfDay=0;stage27ResetStats(z);drawStage27NightLife(z,view,vis);const dayStats={...window.ELDORIA_NIGHT_LIFE_PREVIEW.stats};
     const unchanged=npcBefore===JSON.stringify(z.npcs)&&arraysBefore.join(':')===[z.solids.length,z.torches.length,z.enemies.length,z.loot.length,z.chests.length,z.tiles.length].join(':')&&tilesBefore===JSON.stringify(z.tiles)&&weatherBefore===JSON.stringify(state.weather)&&playerBefore.join(':')===[p.x,p.y,p.vx,p.vy].join(':');
     state.timeOfDay=oldTime;
     return {nightStats,dayStats,unchanged,torchCount:torches.length,treeCount:trees.length};
    },biome);
    const night=result.nightStats,day=result.dayStats;
    if(night.biome!==biome||night.nightFactor<.9)throw new Error('Stage 27 '+biome+' night cycle was not recognized: '+JSON.stringify(night));
    if(night.lampGlows<1||night.treeAnchors<1||night.fireflies<1)throw new Error('Stage 27 '+biome+' did not illuminate existing lamps/trees: '+JSON.stringify(night));
    if(day.nightFactor>.05||day.lampGlows!==0||day.fireflies!==0)throw new Error('Stage 27 '+biome+' night effects remained active in daylight: '+JSON.stringify(day));
    if(!result.unchanged)throw new Error('Stage 27 '+biome+' night ambience modified gameplay state');
    await nightLifePage.screenshot({path:'artifacts/night-life-'+biome+'.png',fullPage:true});
    console.log('Stage 27 night-life pass:',JSON.stringify({biome,night,day,gameStateUnchanged:result.unchanged}));
   }
   if(nightLifeErrors.length)throw new Error(nightLifeErrors.join('\\n'));
   await nightLifePage.close();

   // Stage 28 — deterministic roadside story scenes, read-only and outside gameplay sites.
   const roadsidePage=await browser.newPage(),roadsideErrors=[];
   roadsidePage.on('pageerror',e=>roadsideErrors.push(e.message));
   roadsidePage.on('console',m=>{if(m.type()==='error')roadsideErrors.push(m.text())});
   const roadsideResponse=await roadsidePage.goto('http://127.0.0.1:4173/?roadsideStoriesPreview=1',{waitUntil:'domcontentloaded'});
   if(!roadsideResponse||!roadsideResponse.ok())throw new Error('Stage 28 roadside preview URL failed to load');
   const roadsideFlag=await roadsidePage.evaluate(()=>!!(window.ELDORIA_ROADSIDE_STORIES_PREVIEW&&window.ELDORIA_ROADSIDE_STORIES_PREVIEW.enabled));
   if(!roadsideFlag)throw new Error('Stage 28 opt-in flag was not enabled');
   await roadsidePage.locator('#playerName').fill('Stage28 QA');
   await roadsidePage.locator('#startBtn').click();
   await roadsidePage.locator('#game').waitFor({state:'visible',timeout:5000});
   await roadsidePage.waitForTimeout(500);
   if(await roadsidePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await roadsidePage.keyboard.press('Escape');
   for(const biome of ['main','swamp','ash']){
    const result=await roadsidePage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};switchMap(id,destination.x,destination.y);
     const z=state.zone,p=state.player,preview=window.ELDORIA_ROADSIDE_STORIES_PREVIEW;
     const stops=stage28GetRestStops(z);
     if(!Array.isArray(stops)||stops.length<1||stops.length>3)throw new Error('Stage 28 '+id+' did not produce 1–3 bounded road scenes: '+JSON.stringify(stops));
     const tilesBefore=JSON.stringify(z.tiles),npcsBefore=JSON.stringify(z.npcs),weatherBefore=JSON.stringify(state.weather);
     const countsBefore=[z.solids.length,z.npcs.length,z.enemies.length,z.loot.length,z.chests.length,z.torches.length,z.camps.length,z.outposts.length];
     const playerBefore=[p.x,p.y,p.vx,p.vy],first=stops[0];p.x=first.x;p.y=first.y+115;p.vx=0;p.vy=0;snapCamera();
     render();const stats={...preview.stats};
     const unchanged=tilesBefore===JSON.stringify(z.tiles)&&npcsBefore===JSON.stringify(z.npcs)&&weatherBefore===JSON.stringify(state.weather)&&countsBefore.join(':')===[z.solids.length,z.npcs.length,z.enemies.length,z.loot.length,z.chests.length,z.torches.length,z.camps.length,z.outposts.length].join(':');
     const samePlayer=p.x===first.x&&p.y===first.y+115&&p.vx===0&&p.vy===0;
     return {count:stops.length,types:stops.map(s=>s.kind),stats,unchanged,samePlayer,playerBefore};
    },biome);
    if(result.count<1||result.stats.candidates<1)throw new Error('Stage 28 '+biome+' has no eligible roadside candidates: '+JSON.stringify(result));
    if(result.stats.biome!==biome||result.stats.restStopsDrawn<1)throw new Error('Stage 28 '+biome+' did not draw a visible roadside vignette: '+JSON.stringify(result));
    if(!result.unchanged||!result.samePlayer)throw new Error('Stage 28 '+biome+' visual scenes modified game state: '+JSON.stringify(result));
    await roadsidePage.screenshot({path:'artifacts/roadside-stories-'+biome+'.png',fullPage:true});
    console.log('Stage 28 roadside-stories pass:',JSON.stringify({biome,count:result.count,types:result.types,stats:result.stats,gameStateUnchanged:result.unchanged}));
   }
   if(roadsideErrors.length)throw new Error(roadsideErrors.join('\\n'));
   await roadsidePage.close();

   // Stage 29 — expanded world, deterministic exploration caps, 3/4 camera and opt-in balance telemetry.
   const balancePage=await browser.newPage(),balanceErrors=[];
   balancePage.on('pageerror',e=>balanceErrors.push(e.message));
   balancePage.on('console',m=>{if(m.type()==='error')balanceErrors.push(m.text())});
   const balanceResponse=await balancePage.goto('http://127.0.0.1:4173/?balance=1',{waitUntil:'domcontentloaded'});
   if(!balanceResponse||!balanceResponse.ok())throw new Error('Stage 29 balance test URL failed to load');
   const stage29Api=await balancePage.evaluate(()=>({harness:!!(window.ELDORIA_BALANCE_TEST&&window.ELDORIA_BALANCE_TEST.enabled),limits:window.ELDORIA_STAGE29&&window.ELDORIA_STAGE29.limits,world:window.ELDORIA_STAGE29&&window.ELDORIA_STAGE29.world,camera:window.ELDORIA_STAGE29&&window.ELDORIA_STAGE29.camera}));
   if(!stage29Api.harness||!stage29Api.limits||stage29Api.world.cols!==80||stage29Api.world.rows!==56)throw new Error('Stage 29 API or expanded map dimensions are missing: '+JSON.stringify(stage29Api));
   if(stage29Api.limits.extraSitesPerRegion!==10||stage29Api.limits.totalExtraSites!==30)throw new Error('Stage 29 exploration caps do not match the design');
   if(stage29Api.camera.pitch!==0.88||stage29Api.camera.anchorY!==0.54)throw new Error('Stage 29 camera projection settings were not initialized');
   await balancePage.locator('#playerName').fill('Stage29 QA');await balancePage.locator('#startBtn').click();
   await balancePage.locator('#game').waitFor({state:'visible',timeout:5000});await balancePage.waitForTimeout(500);
   if(await balancePage.locator('#modal').evaluate(el=>el.classList.contains('open')))await balancePage.keyboard.press('Escape');
   if(await balancePage.locator('#eldoria-balance-panel').count()!==1)throw new Error('Stage 29 opt-in balance panel did not appear');
   for(const biome of ['main','swamp','ash']){
    const result=await balancePage.evaluate(id=>{
     const destination=id==='main'?{x:780,y:1220}:{x:1856,y:576};switchMap(id,destination.x,destination.y);
     const z=state.zone,p=state.player,api=window.ELDORIA_STAGE29,limits=api.limits;
     if(z.w!==api.world.width||z.h!==api.world.height)throw new Error('Expanded world dimensions mismatch for '+id);
     if(id==='main'&&(z.village.w<1200||z.village.h<1000))throw new Error('The main town was not enlarged');
     const originalSites=z.explorationSites;
     const first=api.generateExplorationSites(z).map(s=>({id:s.id,x:s.x,y:s.y,sector:s.sector}));
     const second=api.generateExplorationSites(z).map(s=>({id:s.id,x:s.x,y:s.y,sector:s.sector}));
     if(JSON.stringify(first)!==JSON.stringify(second))throw new Error('Exploration sites are not deterministic for '+id);
     if(first.length>limits.extraSitesPerRegion||new Set(first.map(s=>s.sector)).size!==first.length)throw new Error('Exploration cap or sector uniqueness failed for '+id);
     if(first.some(s=>!/^worldsite:(main|swamp|ash):[0-9a-f]{8}:\d+$/.test(s.id)))throw new Error('Exploration ID is not save-compatible');
     const saved={x:p.x,y:p.y,revealT:z.explorationRevealT,found:z.explorationSitesFound,chests:z.chests.slice()};
     let revealed=0;
     if(first.length){
      p.x=first[0].x;p.y=first[0].y;z.explorationRevealT=0;revealed=api.revealExplorationSites(z,p);
      if(!z.chests.some(ch=>ch.worldSiteId===first[0].id&&ch.exploration&&ch.rich===false))throw new Error('Approaching a POI did not reveal a standard cache');
      const old=p.worldDiscoveries;p.worldDiscoveries={...old,[first[0].id]:true};
      const roundtrip=prepareSaveData(makeSaveSnapshot()).player.worldDiscoveries;
      if(roundtrip[first[0].id]!==true)throw new Error('Discovery ID did not survive schema v4 normalization');
      p.worldDiscoveries=old;
     }
     p.x=saved.x;p.y=saved.y;z.explorationRevealT=saved.revealT;z.explorationSitesFound=saved.found;z.chests.splice(0,z.chests.length,...saved.chests);z.explorationSites=originalSites;
     snapCamera();
     const projected=api.project(p.x,p.y),anchor={x:Math.abs(projected.x-innerWidth/2)<1,y:Math.abs(projected.y-innerHeight*0.54)<1};
     const rect=canvas.getBoundingClientRect(),wx=p.x+120,wy=p.y+90;
     state.mouse.x=rect.left+(wx-state.camera.x)*CAMERA_ZOOM*(rect.width/innerWidth);
     state.mouse.y=rect.top+(wy-state.camera.y)*CAMERA_ZOOM*CAMERA_PITCH*(rect.height/innerHeight);
     const mouse=mouseWorldPoint(),mouseError=Math.hypot(mouse.x-wx,mouse.y-wy);
     return {biome:id,world:[z.w,z.h],village:[z.village.w,z.village.h],sites:first.length,uniqueSectors:new Set(first.map(s=>s.sector)).size,revealed,cameraAnchor:anchor,mouseError,limit:limits.extraSitesPerRegion};
    },biome);
    if(result.sites>result.limit||result.uniqueSectors!==result.sites)throw new Error('Stage 29 '+biome+' exceeded exploration limits: '+JSON.stringify(result));
    if(result.sites<5)throw new Error('Stage 29 '+biome+' generated too few eligible exploration locations: '+JSON.stringify(result));
    if(result.revealed!==1)throw new Error('Stage 29 '+biome+' reveal proximity test failed: '+JSON.stringify(result));
    if(!result.cameraAnchor.x||!result.cameraAnchor.y||result.mouseError>1)throw new Error('Stage 29 '+biome+' camera/mouse projection mismatch: '+JSON.stringify(result));
    console.log('Stage 29 world-expansion pass:',JSON.stringify(result));
   }
   const balanceReport=await balancePage.evaluate(()=>window.ELDORIA_BALANCE_TEST.report());
   if(!balanceReport.metrics||balanceReport.metrics.enemySpawns<1||balanceReport.metrics.simSeconds<=0)throw new Error('Stage 29 balance telemetry did not record simulation/enemy creation: '+JSON.stringify(balanceReport));
   await balancePage.screenshot({path:'artifacts/stage29-balance-panel.png',fullPage:true});
   if(balanceErrors.length)throw new Error(balanceErrors.join('\\n'));
   await balancePage.close();

  await page.screenshot({path:'artifacts/eldoria-smoke.png',fullPage:true}).catch(()=>{});
  console.log('PASS: game loads; creator, Dev Console, safe report and opt-in tree texture preview work');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
