// Run the exported function through the existing Playwright CLI. No additional test runner.
export default async function checkGeography(page) {
 const passed=[],network=[],errors=[];const check=(name,ok)=>{if(!ok)throw new Error(name);passed.push(name)};
 page.on('request',r=>network.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:3105/map#planner-engine=leaflet');
 const w=page.locator('#planner-workspace'),panel=page.locator('#planner-panel-content');await page.reload();await w.locator('.leaflet-container').waitFor();
 for(const name of ['Reject non-essential','Close fundraiser invitation']){const b=page.getByRole('button',{name,exact:true});if(await b.isVisible())await b.click();}
 await page.waitForTimeout(3500);const invitation=page.getByRole('button',{name:'Close fundraiser invitation',exact:true});if(await invitation.isVisible())await invitation.click();
 await w.scrollIntoViewIfNeeded();await w.getByRole('button',{name:'Enter fullscreen',exact:true}).click();await page.waitForTimeout(500);
 check('fullscreen workspace opens',await w.getAttribute('role')==='dialog');
 check('real data is default and fixtures absent',(await w.innerText()).includes('real geography')&&!(await w.innerText()).includes('invented places'));
 const search=w.locator('#planner-place-search');await search.fill('Torghatten');await page.getByRole('button',{name:'Torghatten Official place name · Fjell',exact:false}).waitFor({timeout:10000});
 const before=await w.getAttribute('data-comparison-view');await page.getByRole('button',{name:'Torghatten Official place name · Fjell',exact:false}).click();
 check('official mountain selection preserves camera',await w.getAttribute('data-comparison-view')===before);
 const sourceSummary=panel.locator('summary').filter({hasText:'Source & data quality'});await sourceSummary.focus();await page.keyboard.press('Enter');
 check('official details show source id and retrieval date',(await panel.innerText()).includes('Source updated:')&&(await panel.innerText()).includes('© Kartverket / SSR'));await page.keyboard.press('Enter');
 await w.getByRole('button',{name:'Show selected place on map',exact:true}).click();await page.waitForTimeout(450);
 for(let i=0;i<4;i++){await w.getByRole('button',{name:'Zoom in',exact:true}).click();await page.waitForTimeout(300);}
 check('zoom reveals OSM facilities',(await panel.innerText()).includes('OSM SNAPSHOT'));
 await w.getByRole('button',{name:'Map options',exact:true}).click();await w.getByRole('combobox',{name:'Discovery radius',exact:true}).selectOption('5');
 await w.getByRole('button',{name:'Close map options',exact:true}).click();
 const countBefore=network.length;const map=w.locator('.leaflet-container'),box=await map.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.wheel(0,-200);await page.waitForTimeout(500);
 check('map movements never call public POI/geocoder APIs',!network.slice(countBefore).some(u=>/overpass|nominatim|api\/travel-planner\/places/.test(u)));
 await search.fill('Brønnøysund');await page.getByRole('list',{name:'Place search results'}).getByRole('button',{name:'Brønnøysund Official place name',exact:false}).first().waitFor();
 await w.getByRole('combobox',{name:'Use result to',exact:true}).selectOption('origin');await page.getByRole('list',{name:'Place search results'}).getByRole('button',{name:'Brønnøysund Official place name',exact:false}).first().click();
 await w.getByRole('combobox',{name:'Use result to',exact:true}).selectOption('destination');await search.fill('Nesna');await page.getByRole('list',{name:'Place search results'}).getByRole('button',{name:'Nesna Official place name · Tettsted',exact:false}).waitFor();await page.getByRole('list',{name:'Place search results'}).getByRole('button',{name:'Nesna Official place name · Tettsted',exact:false}).click();
 check('official locations form ordered route',await panel.locator('[data-stop-id]').count()===2);
 await panel.getByRole('button',{name:'Move stop 2 up',exact:true}).focus();await page.keyboard.press('Space');await panel.getByRole('button',{name:'Undo',exact:true}).click();check('keyboard reorder and undo retain official names',(await panel.locator('[data-stop-id]').first().innerText()).includes('Brønnøysund'));
 await w.getByRole('button',{name:'Show full route',exact:true}).click();await panel.locator('summary').filter({hasText:'Route details and nearby places'}).click();await panel.getByRole('checkbox',{name:'Show a straight-line preview',exact:true}).check();
 check('corridor explicitly remains schematic',(await w.innerText()).includes('STRAIGHT-LINE PREVIEW · not a road route'));
 await w.getByRole('complementary').getByRole('button',{name:'Explore',exact:true}).click();
 await w.getByRole('button',{name:'Categories · 14/14',exact:true}).click();await w.getByRole('button',{name:'Clear categories',exact:true}).click();check('empty category filter hides records',await page.locator('#planner-results li').count()===0);await w.getByRole('button',{name:'Show all categories',exact:true}).click();await w.getByRole('button',{name:'Close category filters',exact:true}).click();
 await panel.evaluate(n=>n.scrollTop=0);await page.screenshot({path:'output/playwright/travel-planner-phase3a-discovery/leaflet-desktop.png'});
 await w.getByRole('button',{name:'Map options',exact:true}).click();await w.getByRole('combobox',{name:'Map engine',exact:true}).selectOption('maplibre');await w.locator('canvas.maplibregl-canvas').waitFor();await page.waitForTimeout(2500);check('alternative engine preserves route',await w.getByRole('button',{name:'My route · 2/8',exact:true}).count()===1);
 await w.getByRole('button',{name:'Close map options',exact:true}).click();await panel.evaluate(n=>n.scrollTop=0);await page.screenshot({path:'output/playwright/travel-planner-phase3a-discovery/maplibre-desktop.png'});
 for(const width of [390,320,768]){await page.setViewportSize({width,height:844});await page.waitForTimeout(350);check('mobile width '+width+' has no horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
 await page.setViewportSize({width:390,height:844});await page.screenshot({path:'output/playwright/travel-planner-phase3a-discovery/maplibre-mobile.png'});
 const toggle=w.getByRole('button',{name:'Collapse planner panel',exact:true});await toggle.click();check('mobile panel collapses',await panel.isHidden());await w.getByRole('button',{name:'Expand planner panel',exact:true}).click();
 await w.getByRole('button',{name:'Map options',exact:true}).click();await w.getByRole('combobox',{name:'Map engine',exact:true}).selectOption('leaflet');await w.locator('.leaflet-container').waitFor();await w.getByRole('button',{name:'Close map options',exact:true}).click();await page.waitForTimeout(700);await panel.evaluate(n=>n.scrollTop=0);await page.screenshot({path:'output/playwright/travel-planner-phase3a-discovery/leaflet-mobile.png'});
 const scrollAreas=await w.evaluate(n=>[...n.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return ['auto','scroll'].includes(s.overflowY)&&e.scrollHeight>e.clientHeight+1&&e.getClientRects().length}).length);check('one independent vertical scrolling panel',scrollAreas===1);
 await w.getByRole('button',{name:'Exit fullscreen',exact:true}).click();await page.waitForFunction(()=>document.getElementById('planner-workspace')?.getAttribute('role')==='region');check('fullscreen exits normally',await w.getAttribute('role')==='region');
 check('no runtime exceptions',errors.length===0);check('no public Overpass or Nominatim calls',!network.some(u=>/overpass|nominatim/.test(u)));
 return {passed,errors,localDataRequests:network.filter(u=>u.includes('/data/travel-planner/')).length,searchRequests:network.filter(u=>u.includes('/api/travel-planner/places')).length};
}
