// Local Playwright CLI checks; weather is explicitly synthetic, never fetched from MET.
export default async function checkWorkspace(page, stage = 'after') {
 const passed=[],measurements=[],errors=[],weatherRequests=[];
 const check=(name,ok)=>{if(!ok)throw Error(name);passed.push(name)};
 page.on('pageerror',e=>errors.push(e.message));
 await page.unrouteAll({behavior:'wait'});
 await page.route('**/api/travel-planner/weather',async route=>{
  weatherRequests.push(route.request().postDataJSON());const now=new Date().toISOString();
  await route.fulfill({json:{provenance:'synthetic-test',product:'forecast',coordinates:[12.2,65.4],retrievedAt:now,checkedAt:now,expiresAt:new Date(Date.now()+1800000).toISOString(),nextRequestAt:new Date(Date.now()+1800000).toISOString(),stale:false,deprecated:false,cache:'hit',forecast:{updatedAt:now,points:[{time:now,temperature:3,wind:5,direction:270,gust:null,precipitationRate:null,periods:[{hours:1,precipitation:.2,symbol:'cloudy'}]}]}}});
 });
 await page.setViewportSize({width:1536,height:864});await page.goto('http://127.0.0.1:3105/map#planner-engine=leaflet');await page.reload();
 const w=page.locator('#planner-workspace'),panel=page.locator('#planner-panel-content');await w.locator('.leaflet-container').waitFor();
 for(const name of ['Reject non-essential','Close fundraiser invitation']){const b=page.getByRole('button',{name,exact:true});if(await b.isVisible())await b.click()}
 await page.waitForTimeout(3500);const f=page.getByRole('button',{name:'Close fundraiser invitation',exact:true});if(await f.isVisible())await f.click();
 await w.locator('#planner-place-search').fill('Brønnøysund');await page.getByRole('list',{name:'Place search results'}).getByRole('button',{name:'Brønnøysund Official place name',exact:false}).first().click();
 const card=panel.locator('section[aria-labelledby="selected-feature"] > details').last();await card.locator('summary').first().click();await card.getByRole('button',{name:'Load forecast',exact:true}).click();await card.getByText('SYNTHETIC WEATHER TEST',{exact:false}).waitFor();
 const sizes=[[1366,768],[1536,864],[1920,1080],[2560,1440],[820,1180],[390,844],[844,390]];
 const center=view=>{const merc=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));return[(view.west+view.east)/2,Math.atan(Math.sinh((merc(view.north)+merc(view.south))/2))*180/Math.PI]};
 for(const engine of ['leaflet','maplibre']){
  if(engine==='maplibre'){await w.getByRole('button',{name:'Map options',exact:true}).click();await w.getByRole('combobox',{name:'Map engine',exact:true}).selectOption(engine);await w.locator('canvas.maplibregl-canvas').waitFor();await w.getByRole('button',{name:'Close map options',exact:true}).click();}
  let prior=null;
  for(const [width,height]of sizes){
   await page.setViewportSize({width,height});await w.scrollIntoViewIfNeeded();await page.waitForTimeout(650);
   const row=await w.evaluate(n=>{const map=n.querySelector('.leaflet-container,.maplibregl-map'),p=n.querySelector('#planner-panel-content'),aside=p.parentElement,grid=aside.parentElement,tabs=aside.firstElementChild;const r=e=>{const b=e.getBoundingClientRect();return {width:b.width,height:b.height,top:b.top,left:b.left}};return {workspace:r(n),grid:r(grid),map:r(map),panel:r(aside),tabs:r(tabs),view:JSON.parse(n.dataset.comparisonView),scrollContainers:[...n.querySelectorAll('*')].filter(e=>['auto','scroll'].includes(getComputedStyle(e).overflowY)&&e.scrollHeight>e.clientHeight+1&&e.getClientRects().length).length,overflow:document.documentElement.scrollWidth>innerWidth,bodyLocked:document.body.style.overflow==='hidden',canvas:map.querySelector('canvas')?r(map.querySelector('canvas')):null}});
   measurements.push({engine,width,height,...row});
   check(`${engine} ${width}x${height}: readable map, one scrolling panel, no page lock/overflow`,row.map.height>=100&&row.scrollContainers===1&&!row.overflow&&!row.bodyLocked);
   if(width>=1024&&height>500){check(`${engine} ${width}: matching map/panel height`,Math.abs(row.panel.height-row.grid.height)<2&&row.map.height>row.grid.height-70);if(stage==='after'){check(`${engine} ${width}: expanded responsive desktop`,row.grid.height>=650&&row.grid.height<=851);if(height>=1080)check(`${engine} ${width}: large desktop map approximately 750–850px`,row.map.height>=750&&row.map.height<=851);}}
   if(row.canvas)check(`${engine} ${width}: resized canvas fills map`,Math.abs(row.canvas.width-row.map.width)<2&&Math.abs(row.canvas.height-row.map.height)<2);
   if(prior){const a=center(prior),b=center(row.view);check(`${engine} ${width}: resize retains camera`,Math.abs(a[0]-b[0])<.02&&Math.abs(a[1]-b[1])<.02&&Math.abs(prior.zoom-row.view.zoom)<.02);}prior=row.view;
   check(`${engine} ${width}: selected place and loaded weather retained`,await card.getByText('SYNTHETIC WEATHER TEST',{exact:false}).count()===1);
   await card.getByText('Forecast for ',{exact:false}).first().scrollIntoViewIfNeeded();await page.screenshot({path:`output/playwright/travel-planner-phase3c11/${stage}-${engine}-${width}x${height}.png`});
  }
  await page.setViewportSize({width:1536,height:864});await w.scrollIntoViewIfNeeded();await page.waitForTimeout(400);
  const tabs=panel.locator('..').locator('> div').first(),before=await tabs.boundingBox();await panel.evaluate(n=>n.scrollTop=n.scrollHeight);const after=await tabs.boundingBox();check(`${engine}: navigation remains fixed while panel scrolls`,Math.abs(before.y-after.y)<1);
  if(stage==='after'){
   await w.evaluate(n=>window.scrollTo(0,window.scrollY+n.getBoundingClientRect().top));await panel.evaluate(n=>n.scrollTop=n.scrollHeight);const box=await panel.boundingBox(),y=await page.evaluate(()=>scrollY);await page.mouse.move(box.x+box.width/2,Math.min(box.y+40,800));await page.waitForTimeout(500);await page.mouse.wheel(0,240);await page.waitForTimeout(400);await page.mouse.wheel(0,240);await page.waitForTimeout(450);check(`${engine}: panel boundary allows normal page scrolling`,await page.evaluate(()=>scrollY)>y+20);
   await w.evaluate(n=>window.scrollTo(0,window.scrollY+n.getBoundingClientRect().top));const map=w.locator('.leaflet-container,.maplibregl-map'),m=await map.boundingBox(),mapPageY=await page.evaluate(()=>scrollY);await page.mouse.move(m.x+m.width/2,Math.min(m.y+80,750));await page.mouse.wheel(0,80);await page.waitForTimeout(450);check(`${engine}: map wheel gesture does not scroll page`,Math.abs(await page.evaluate(()=>scrollY)-mapPageY)<2);
  }
  await w.getByRole('button',{name:'Collapse planner panel',exact:true}).click();await w.getByRole('button',{name:'Expand planner panel',exact:true}).click();check(`${engine}: panel collapse retains weather`,await card.getByText('SYNTHETIC WEATHER TEST',{exact:false}).count()===1);
  await w.getByRole('button',{name:'Enter fullscreen',exact:true}).focus();await page.keyboard.press('Enter');await page.waitForTimeout(350);check(`${engine}: keyboard fullscreen is viewport sized`,Math.abs((await w.boundingBox()).height-864)<2&&await w.getAttribute('role')==='dialog');await page.keyboard.press('Escape');await page.waitForTimeout(350);check(`${engine}: Escape restores normal scrolling and focus`,await w.getAttribute('role')==='region'&&await page.evaluate(()=>document.body.style.overflow!=='hidden')&&await w.getByRole('button',{name:'Enter fullscreen',exact:true}).evaluate(n=>n===document.activeElement));
  await w.getByRole('button',{name:'Back to page',exact:true}).click();check(`${engine}: normal page return remains accessible`,await page.locator('#planner-page-return').evaluate(n=>n===document.activeElement));
 }
 check('weather loading independent of all viewport changes',weatherRequests.length===1);check('no renderer/runtime errors',errors.length===0);await page.unrouteAll({behavior:'wait'});return {stage,passed,measurements,weatherRequests:weatherRequests.length,errors,note:'Chromium touch/viewport emulation; no physical-device or screen-reader certification.'};
}
