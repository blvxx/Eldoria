const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
  const response=await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  if(!response||!response.ok())throw new Error('Game page failed to load');
  await page.waitForTimeout(1000);
  if(await page.locator('body').count()!==1)throw new Error('Document body missing');
  if(await page.locator('canvas').count()===0)throw new Error('No Canvas element found');
  if(errors.length)throw new Error(errors.join('\n'));
  await page.screenshot({path:'artifacts/eldoria-smoke.png',fullPage:true}).catch(()=>{});
  console.log('PASS: game loads in Chromium, Canvas exists, no uncaught browser errors');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
