import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir } from 'node:fs/promises';
import { chromium, devices } from 'playwright';
import { PerspectiveCamera, Vector3 } from 'three';
import { SECTORS, ovalPoint } from '../src/model/layout.ts';
import { pose } from '../src/view/camera.ts';

const url=process.env.PORTADA_URL||'http://127.0.0.1:4293/';
const evidence=process.env.PORTADA_EVIDENCE;
if(evidence)await mkdir(evidence,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.PORTADA_CHROMIUM,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const errors=[];

async function settle(page){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}
async function open(context){
  const page=await context.newPage();
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',entry=>{if(entry.type()==='error')errors.push(entry.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(response.url());});
  page.on('requestfailed',request=>errors.push(request.failure()?.errorText+' '+request.url()));
  assert.equal((await page.goto(url,{waitUntil:'domcontentloaded'})).status(),200);
  try { await page.locator('[data-render="ready"]').waitFor({timeout:65000}); }
  catch(error){throw new Error('El estadio no terminó de cargar. '+errors.join(' · '),{cause:error});}
  await page.evaluate(()=>document.fonts.ready);
  await settle(page);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth));
  return {page,stage:page.locator('.stage'),canvas:page.locator('canvas')};
}

async function frameHash(canvas,mask=true){
  const style='.stage .hud-top,.stage .hud-bottom,.stage .zoom{visibility:hidden!important} .stage canvas{outline:none!important}';
  return createHash('sha256').update(await canvas.screenshot(mask?{style}:{})).digest('hex');
}
async function save(locator,name){
  if(evidence)await locator.screenshot({path:evidence+'/'+name+'.png'});
}
const exact=(page,name)=>page.getByRole('button',{name,exact:true});

try {
  const desktop=await browser.newContext({viewport:{width:1370,height:900},reducedMotion:'reduce'});
  const {page,stage,canvas}=await open(desktop);
  await save(page.locator('#inicio'),'inicio');
  await exact(page,'Aérea').click();
  await settle(page);
  await save(stage,'aerea');
  const area=await canvas.boundingBox(),aspect=area.width/area.height;
  const aerial=pose('aerial',aspect);
  const camera=new PerspectiveCamera(44,aspect,.4,1630);
  camera.position.set(...aerial.position);
  camera.lookAt(...aerial.target);
  camera.updateMatrixWorld();
  const north=SECTORS.find(stand=>stand.id==='norte');
  const projected=new Vector3(...ovalPoint((north.start+north.end)/2,51,3.25)).project(camera);
  await page.mouse.click(area.x+(projected.x+1)*.5*area.width,area.y+(1-projected.y)*.5*area.height);
  assert.equal(await stage.getAttribute('data-view'),'norte','clic sobre la galería 3D');

  for(const stand of SECTORS){
    await exact(page,stand.name+' en el plano').click();
    assert.equal(await stage.getAttribute('data-view'),stand.id);
  }
  await exact(page,'Tribuna Pacífico en el plano').click();
  await page.getByLabel('Sector',{exact:true}).selectOption('P-B03');
  assert.equal(await stage.getAttribute('data-view'),'block');
  await page.getByLabel('Fila',{exact:true}).selectOption('1');
  await exact(page,'Asiento 7').click();
  assert.match(await page.locator('.plan-selection').innerText(),/P-B03-F01-A07/);
  await save(page.locator('#plano'),'plano');
  await exact(page,'Ver desde mi asiento').click();
  await settle(page);
  assert.equal(await stage.getAttribute('data-view'),'seat');
  assert.match(await page.locator('.seat-view').innerText(),/P-B03-F01-A07/);
  const low=await frameHash(canvas);
  await save(stage,'pacifico-fila-baja');

  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await settle(page);
  const rotated=await frameHash(canvas);
  assert.notEqual(rotated,low,'giro desde la butaca');
  await exact(page,'Acercar').click();
  await settle(page);
  const zoom=await frameHash(canvas);
  assert.notEqual(zoom,rotated,'zoom desde la butaca');
  await exact(page,'Restablecer cámara').click();
  await settle(page);
  assert.notEqual(await frameHash(canvas),zoom);
  assert.match(await page.locator('.seat-view').innerText(),/P-B03-F01-A07/);
  await exact(page,'Asiento siguiente').click();
  await settle(page);
  assert.match(await page.locator('.seat-view').innerText(),/P-B03-F01-A08/);
  assert.notEqual(await frameHash(canvas),low,'misma fila, asiento distinto');

  await exact(page,'Volver al plano').click();
  assert.equal(await stage.getAttribute('data-view'),'aerial');
  assert.equal(await exact(page,'Asiento 8').getAttribute('aria-pressed'),'true');
  await page.getByLabel('Fila',{exact:true}).selectOption('22');
  await exact(page,'Asiento 7').click();
  await exact(page,'Ver desde mi asiento').click();
  await settle(page);
  const high=await frameHash(canvas);
  assert.notEqual(high,low,'diferente altura y distancia a la cancha');
  await save(stage,'pacifico-fila-alta');

  await exact(page,'Cambiar asiento').click();
  await page.getByLabel('Buscar por código').fill('N-B03-F99-A07');
  await exact(page,'Buscar asiento').click();
  await page.getByRole('alert').filter({hasText:'No encontramos ese asiento'}).waitFor();
  await page.getByLabel('Buscar por código').fill(' n b3 f4 a7 ');
  await exact(page,'Buscar asiento').click();
  assert.match(await page.locator('.plan-selection').innerText(),/N-B03-F04-A07/);
  await exact(page,'Ver desde mi asiento').click();
  await settle(page);
  assert.notEqual(await frameHash(canvas),high,'perspectiva opuesta tras buscar');
  await save(stage,'galeria-norte');
  await exact(page,'Comparar con anterior').click();
  assert.match(await page.locator('.seat-view').innerText(),/P-B03-F22-A07/);
  await exact(page,'Iluminación nocturna').click();
  assert.equal(await stage.getAttribute('data-light'),'night');
  await settle(page);
  assert.notEqual(await frameHash(canvas),high,'iluminación nocturna');
  await save(stage,'noche');
  await exact(page,'Iluminación diurna').click();
  await exact(page,'Visor 3D').click();
  await exact(page,'Exterior').click();
  await save(stage,'fachada');
  await page.locator('.site img').evaluate(image=>image.decode());
  await desktop.close();

  const tablet=await browser.newContext({...devices['iPad (gen 7)'],reducedMotion:'reduce'});
  const slate=await open(tablet);
  await exact(slate.page,'Tribuna Andes en el plano').tap();
  assert.equal(await slate.stage.getAttribute('data-view'),'andes');
  await tablet.close();

  const mobile=await browser.newContext({...devices['iPhone 13'],reducedMotion:'reduce'});
  const phone=await open(mobile);
  await save(phone.page.locator('#plano'),'plano-movil');
  await exact(phone.page,'Tribuna Andes en el plano').tap();
  await phone.page.getByLabel('Sector',{exact:true}).selectOption('A-B03');
  await phone.page.getByLabel('Fila',{exact:true}).selectOption('15');
  await exact(phone.page,'Asiento 9').tap();
  await exact(phone.page,'Ver desde mi asiento').tap();
  assert.equal(await phone.stage.getAttribute('data-view'),'seat');
  await phone.canvas.scrollIntoViewIfNeeded();
  await save(phone.stage,'asiento-movil');
  const shot=await frameHash(phone.canvas,false),bounds=await phone.canvas.boundingBox();
  const x=Math.round(bounds.x+bounds.width*.44),y=Math.round(bounds.y+bounds.height*.44);
  const touch=await mobile.newCDPSession(phone.page);
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
  for(let i=1;i<=5;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+i*6,y:y+i}]});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await settle(phone.page);
  const touchPan=await frameHash(phone.canvas,false);
  assert.notEqual(touchPan,shot,'giro táctil desde el asiento');
  const fingers=d=>[{x:x-d,y,id:1},{x:x+d,y,id:2}];
  await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers(22)});
  for(let i=1;i<=5;i++)await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:fingers(22+i*5)});
  await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  await settle(phone.page);
  assert.notEqual(await frameHash(phone.canvas,false),touchPan,'zoom táctil desde el asiento');
  await exact(phone.page,'Volver al plano').tap();
  assert.equal(await phone.stage.getAttribute('data-view'),'aerial');
  assert.equal(await exact(phone.page,'Asiento 9').getAttribute('aria-pressed'),'true');
  await mobile.close();

  const fallback=await browser.newContext({viewport:{width:1000,height:740},reducedMotion:'reduce'});
  await fallback.addInitScript(()=>{
    const native=HTMLCanvasElement.prototype.getContext;
    window.blockWebGL=true;
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      return window.blockWebGL&&/^webgl/.test(kind)?null:native.call(this,kind,...args);
    };
  });
  const retry=await fallback.newPage();
  await retry.goto(url);
  await retry.locator('[data-render="unavailable"]').waitFor();
  await retry.getByLabel('Buscar por código').fill('S-B03-F02-A08');
  await exact(retry,'Buscar asiento').click();
  await exact(retry,'Ver desde mi asiento').click();
  assert.equal(await retry.locator('.fallback img').count(),0,'la vista de asiento requiere el modelo');
  await retry.evaluate(()=>{window.blockWebGL=false;});
  await exact(retry,'Reintentar').click();
  await retry.locator('[data-render="ready"][data-view="seat"]').waitFor({timeout:45000});
  assert.match(await retry.locator('.seat-view').innerText(),/S-B03-F02-A08/);
  await fallback.close();

  assert.deepEqual(errors,[],'sin errores de consola, recursos ni página');
  console.log('Plano, selección, búsqueda, cambio espacial, comparación, día y noche, exterior, escritorio, tablet y tacto verificados.');
}finally{
  await browser.close();
}
