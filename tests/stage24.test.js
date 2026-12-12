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

test('Stage 24 settlement detail preview is opt-in and does not request assets',()=>{
 const start=html.indexOf('<script id="eldoria-settlement-detail-preview-loader">');
 const end=html.indexOf('</script>',start);
 assert.ok(start>=0&&end>start,'Stage 24 loader must exist');
 const loader=html.slice(start,end);
 assert.match(loader,/get\('settlementDetailPreview'\)==='1'/);
 assert.match(loader,/window\.ELDORIA_SETTLEMENT_DETAIL_PREVIEW=/);
 assert.match(loader,/groundCells:0/);
 assert.match(loader,/houseDetails:0/);
 assert.doesNotMatch(loader,/new Image|fetch\s*\(|XMLHttpRequest/,'preview must not load external assets');
});

test('Stage 24 settlement paving reads existing plaza/path tiles and is deterministic',()=>{
 const helper=sourceBetween('function drawStage24SettlementGround(z,cx,cy){','function drawStage24HouseDetails(h){');
 assert.match(helper,/stage24SettlementEnabled\(z\)/);
 assert.match(helper,/z\.village/);
 assert.match(helper,/z\.tiles\[r\*z\.cols\+c\]/);
 assert.match(helper,/TILE\.PLAZA/);
 assert.match(helper,/TILE\.PATH/);
 assert.match(helper,/stage16DetailHash\(c,r,61\)/);
 assert.match(helper,/z\.id==='swamp'/);
 assert.match(helper,/z\.id==='ash'/);
 assert.match(helper,/preview\.stats\.groundCells\+\+/);
 assert.match(helper,/preview\.stats\.pathCells\+\+/);
 assert.doesNotMatch(helper,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(helper,/\.(?:push|pop|splice|sort)\s*\(/);
 assert.doesNotMatch(helper,/state\.(?:player|zone|world|dungeon)\s*\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});

test('Stage 24 facade detail overlays only existing village houses',()=>{
 const helper=sourceBetween('function drawStage24HouseDetails(h){','function drawStage24StreetLamp(t){');
 assert.match(helper,/stage24SettlementEnabled\(\)/);
 assert.match(helper,/!h\.village/);
 assert.match(helper,/z\.id==='swamp'/);
 assert.match(helper,/z\.id==='ash'/);
 assert.match(helper,/palette\.flower/);
 assert.match(helper,/preview\.stats\.houseDetails\+\+/);
 assert.doesNotMatch(helper,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(helper,/\.(?:push|pop|splice|sort)\s*\(/);
});

test('Stage 24 street lamps reuse existing torch instances and do not add light sources',()=>{
 const lamp=sourceBetween('function drawStage24StreetLamp(t){','function drawStage24StallDetails(s){');
 const torch=sourceBetween('function drawTorch(t){','function drawPortal(po)');
 assert.match(torch,/stage24SettlementEnabled\(\)/);
 assert.match(torch,/drawStage24StreetLamp\(t\);return/);
 assert.match(lamp,/preview\.stats\.streetLamps\+\+/);
 assert.doesNotMatch(lamp,/state\.zone\.torches|z\.torches|\.push\s*\(/);
 assert.match(torch,/ELDORIA_DYNAMIC_LIGHTING_PREVIEW/,'the existing lighting behavior remains available');
 assert.doesNotMatch(lamp,/\b(?:random|Math\.random)\s*\(/);
});

test('Stage 24 market stall detail is decorative and leaves merchant interaction unchanged',()=>{
 const helper=sourceBetween('function drawStage24StallDetails(s){','function drawHouseSpriteOverlays');
 assert.match(helper,/ТОРГ/);
 assert.match(helper,/РЫНОК/);
 assert.match(helper,/preview\.stats\.stallDetails\+\+/);
 const stall=sourceBetween('function drawStall(s){','function drawWell(o){');
 assert.match(stall,/drawStage24StallDetails\(s\)/);
 assert.doesNotMatch(helper,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(helper,/\.(?:push|pop|splice|sort)\s*\(/);
});

test('Stage 24 does not change world generation, collision data, saves or gameplay state',()=>{
 const region=sourceBetween('function stage24SettlementEnabled','function drawHouseSprite(h){')+
  sourceBetween('function drawStage24SettlementGround(z,cx,cy){','function drawStage24HouseDetails(h){')+
  sourceBetween('function drawStage24HouseDetails(h){','function drawStage24StreetLamp(t){')+
  sourceBetween('function drawStage24StreetLamp(t){','function drawStage24StallDetails(s){')+
  sourceBetween('function drawStage24StallDetails(s){','function drawHouseSpriteOverlays');
 assert.doesNotMatch(region,/PERSIST|localStorage|saveGame|loadFromSave/);
 assert.doesNotMatch(region,/\b(?:random|Math\.random)\s*\(/);
 assert.doesNotMatch(region,/state\.(?:player|zone|world|dungeon)\s*\.[A-Za-z_$][\w$]*\s*=(?!=)/);
});
