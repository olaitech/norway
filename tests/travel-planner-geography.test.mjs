import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const dir = mkdtempSync(join(tmpdir(), 'trips-geography-'));
const modules = ['types','geometry','geographic','snapshot','discovery','policy','search-server','search-client','presentation','category-icons'];
for (const name of modules) {
 const source = readFileSync(new URL('../src/lib/travel-planner/' + name + '.ts', import.meta.url), 'utf8');
 writeFileSync(join(dir,name+'.mjs'),ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from "\.\/(.*?)"/g,'from "./$1.mjs"'));
}
after(() => { for (const name of modules) unlinkSync(join(dir,name+'.mjs')); rmdirSync(dir); });
const load = name => import(pathToFileURL(join(dir,name+'.mjs')));
const { parseSsr, searchText, matchPlaces, deduplicatePlaces } = await load('geographic');
const { readSnapshot, normalizeOsm } = await load('snapshot');
const { discoverPlaces, createDiscoveryLoader, needsLofoten } = await load('discovery');
const { createPlaceSearch } = await load('search-server');
const { mappedSegmentLengthMeters } = await load('geometry');
const { geographicFacts, displayPlaceName, markerSize, markerTargetSize } = await load('presentation');
const osm = JSON.parse(readFileSync(new URL('../public/data/travel-planner/helgeland-osm.json', import.meta.url),'utf8'));
const ssr = JSON.parse(readFileSync(new URL('../public/data/travel-planner/norway-places.json', import.meta.url),'utf8'));
const stamp='2026-12-30T12:00:00Z';
const row={stedsnummer:196102,stedstatus:'aktiv',navneobjekttype:'By',oppdateringsdato:'2020-02-14T23:25:25',representasjonspunkt:{koordsys:4326,nord:65.46814,øst:12.20746},stedsnavn:[{navnestatus:'hovednavn',skrivemåte:'Brønnøysund',skrivemåtestatus:'godkjent og prioritert'},{skrivemåte:'Alternative name',skrivemåtestatus:'godkjent'}]};
const payload={navn:[row]};
const request=(q,extra={})=>new Request('http://127.0.0.1:3105/api/travel-planner/places',{method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3105',...extra},body:JSON.stringify({q})});
test('official names retain Norwegian spelling, approved alternatives, IDs and correct coordinate axes',()=>{
 const [place]=parseSsr(payload,stamp);assert.equal(place.id,'ssr:196102');assert.deepEqual(place.coordinates,[12.20746,65.46814]);assert.equal(place.source.updatedAt,row.oppdateringsdato);assert.equal(place.source.retrievedAt,stamp);assert.equal(place.provenance,'kartverket-ssr');
 assert.equal(matchPlaces([place],'Bronnoysund').length,1);assert.equal(matchPlaces([place],'Alternative').length,1);
 for(const change of [{stedstatus:'utgått'},{representasjonspunkt:{koordsys:25833,nord:65,øst:12}},{representasjonspunkt:{koordsys:4326,nord:Infinity,øst:12}},{stedsnavn:[]}])assert.deepEqual(parseSsr({navn:[{...row,...change}]},stamp),[]);
 assert.throws(()=>parseSsr({navn:Array(501).fill(row)},stamp));
});
test('search boundary rejects arbitrary URLs, wildcards, control characters and excessive input',()=>{
 assert.equal(searchText('  Tromsø  '),'Tromsø');assert.equal(searchText('Å'),'Å');
 for(const value of ['',null,'x'.repeat(81),'https://example.org','*','A\u0000B'])assert.throws(()=>searchText(value));
});
test('source identities and explicit cross-provider identity deduplicate without merging nearby businesses',()=>{
 const [a]=parseSsr(payload,stamp);assert.equal(deduplicatePlaces([a,a]).length,1);
 assert.equal(deduplicatePlaces([a,{...a,id:'ssr:2'}]).length,2);
 const x={...a,wikidata:'Q123'};const y={...a,id:'osm:node/1',wikidata:'Q123',source:{...a.source,provider:'openstreetmap'}};
 const result=deduplicatePlaces([x,y]);assert.equal(result.length,1);assert.equal(result[0].otherSources.length,1);
});
test('distributed snapshots contain only real, attributable, bounded geographic records and mapped paths',()=>{
 const points=readSnapshot(osm),towns=readSnapshot(ssr);assert.equal(points.length,793);assert.equal(towns.length,100);
 assert.ok(points.every(p=>p.provenance==='osm-extract'&&p.source.url.startsWith('https://www.openstreetmap.org/')));
 assert.ok(points.filter(p=>p.geometry).length>0);assert.ok(points.filter(p=>p.geometry).every(p=>p.geometry.length<=300));
 assert.ok(towns.some(p=>p.name==='Brønnøysund'&&p.id==='ssr:196102'));
 for(const p of [...points,...towns])assert.ok(p.source.id&&p.source.retrievedAt&&p.source.licence);
 const bad={...osm,features:[{...points[0],source:{...points[0].source,url:'javascript:alert(1)'}},{...points[0],aliases:[{}]},{...points[0],coordinates:[NaN,66]}]};assert.equal(readSnapshot(bad).length,0);
});
test('OSM importer discards contributor identity and unprovided live business fields',()=>{
 const result=normalizeOsm({retrievedAt:stamp,osmBase:stamp,elements:[{type:'node',id:1,lat:66,lon:12,timestamp:stamp,user:'private contributor',uid:42,tags:{amenity:'cafe',name:'Mapped cafe',opening_hours:'24/7',fee:'yes'}}]});
 assert.equal(result.features.length,1);assert.ok(!JSON.stringify(result).includes('private contributor'));assert.ok(!JSON.stringify(result).includes('24/7'));
});
const bounds={west:11.8,east:13.4,south:65.3,north:66.45};
test('mapped length uses every valid vertex, including legacy paths without stored measures',()=>{
 const original=readSnapshot(osm).find(p=>p.geometry);assert.ok(mappedSegmentLengthMeters(original.geometry)>0);
 const line=[[12,66],[12.01,66],[12.01,66.01]];
 const length=mappedSegmentLengthMeters(line);assert.ok(length>1500&&length<1600);
 for(const invalid of [undefined,[],[[12,66]],[[12,66],[NaN,66]],[[12,66],[200,66]],[[12,66],[12,66]],Array(1001).fill([12,66])])assert.equal(mappedSegmentLengthMeters(invalid),null);
 assert.deepEqual(geographicFacts({...original,attributes:{mappedLengthMeters:99999}}).find(([k])=>k==='Mapped segment length'),['Mapped segment length',`${(mappedSegmentLengthMeters(original.geometry)/1000).toFixed(2)} km`]);
 assert.ok(!geographicFacts({...original,geometry:undefined,attributes:{mappedLengthMeters:99999}}).some(([k])=>k==='Mapped segment length'));
});
test('details show category-relevant source facts without inventing missing attributes or changing proper names',()=>{
 const base=readSnapshot(osm)[0],attributes={elevationMeters:123,difficulty:'alpine_hiking',surface:'rock',seasonal:'yes',footAccess:'yes',wheelchair:'no',drinkingWater:'yes'};
 const hike={...base,category:'hiking',name:'marked path',kind:'Mapped path',attributes};
 assert.equal(displayPlaceName(hike),'Marked path');assert.equal(displayPlaceName({...hike,name:'Åkvikfjellet'}),'Åkvikfjellet');
 assert.ok(geographicFacts(hike).some(([k,v])=>k==='Mapped difficulty'&&v==='alpine hiking'));
 assert.ok(!geographicFacts(hike).some(([k])=>/water|Wheelchair/i.test(k)));
 assert.deepEqual(geographicFacts({...base,category:'food',attributes}).map(([k])=>k),['Wheelchair source tag']);
 assert.deepEqual(geographicFacts({...base,attributes:undefined}),[]);
 assert.ok(geographicFacts({...base,kind:'Drinking water point',attributes}).some(([k])=>k==='Drinking water source tag'));
});
test('marker visuals scale by zoom and map width while interaction targets stay generous',()=>{
 assert.equal(markerTargetSize,44);assert.ok(markerSize(8,true)<markerSize(14,true));assert.ok(markerSize(12,true)<markerSize(12,false));
 assert.ok(markerSize(12,false,true)>markerSize(12,false));assert.ok(markerSize(18,false,true)<markerTargetSize);
});
test('zoom tiers, categories, radius and access restrictions progressively reveal actual pilot places',()=>{
 const data=[...readSnapshot(ssr),...readSnapshot(osm)],query={bounds,zoom:4,categories:['places','facilities','food']};
 const national=discoverPlaces(data,query).features;assert.ok(national.length>0&&national.every(p=>p.category==='places'));
 const local=discoverPlaces(data,{...query,zoom:14,categories:['facilities']}).features;assert.ok(local.length>0&&local.length<=150);assert.ok(local.every(p=>!['private','no'].includes(p.access)));
 assert.deepEqual(discoverPlaces(data,{...query,categories:[]}).features,[]);
 const area={center:[12.62,66.02],radiusKm:1};assert.ok(discoverPlaces(data,{...query,zoom:14,area}).features.length<discoverPlaces(data,{...query,zoom:14}).features.length);
 assert.throws(()=>discoverPlaces(data,{...query,zoom:Infinity}));
});
test('local search fails closed before outbound requests in production and for cross-site callers',async()=>{
 let calls=0;const handle=createPlaceSearch(async()=>{calls++;return Response.json(payload)});
 assert.equal((await handle(request('Nesna'),false)).status,404);
 assert.equal((await handle(request('Nesna',{origin:'https://other.example'}),true)).status,403);
 assert.equal((await handle(request('Nesna',{'sec-fetch-site':'cross-site'}),true)).status,403);
 assert.equal((await handle(request('Nesna',{host:'evil.example'}),true)).status,403);assert.equal(calls,0);
});
test('local search bounds input and upstream response size without leaking internal errors',async()=>{
 let calls=0;const handle=createPlaceSearch(async()=>{calls++;return new Response('x'.repeat(200001))});
 assert.equal((await handle(request('*'),true)).status,400);
 assert.equal((await handle(request('x'.repeat(1100)),true)).status,413);assert.equal(calls,0);
 const response=await handle(request('Nesna'),true);assert.equal(response.status,503);assert.ok(!(await response.text()).includes('Upstream response'));assert.equal(calls,1);
});
test('official search uses one fixed host, bounded parameters, timeout, no redirect and cache coalescing',async()=>{
 let calls=0,resolve;const gate=new Promise(r=>resolve=r);
 const handle=createPlaceSearch(async(url,options)=>{calls++;assert.equal(url.origin,'https://ws.geonorge.no');assert.equal(url.searchParams.get('sok'),'Brønn*');assert.equal(url.searchParams.get('treffPerSide'),'8');assert.equal(options.redirect,'error');assert.ok(options.signal);await gate;return Response.json(payload)});
 const first=handle(request('Brønn'),true),same=handle(request('Brønn'),true);await new Promise(r=>setTimeout(r,10));
 assert.equal((await handle(request('Other'),true)).status,429);resolve();assert.equal((await first).status,200);assert.equal((await same).status,200);assert.equal((await handle(request('Brønn'),true)).status,200);assert.equal(calls,1);
});
test('upstream throttling blocks new requests without retrying and local minute quotas recover',async()=>{
 let calls=0,time=0;const fail=createPlaceSearch(async()=>{calls++;return new Response('',{status:429,headers:{'retry-after':'120'}})},()=>time);
 assert.equal((await fail(request('Nesna'),true)).status,503);assert.equal((await fail(request('Oslo'),true)).status,429);assert.equal(calls,1);time=120001;await fail(request('Oslo'),true);assert.equal(calls,2);
 calls=0;time=0;const ok=createPlaceSearch(async()=>{calls++;return Response.json(payload)},()=>time);
 for(let i=0;i<20;i++)assert.equal((await ok(request('Name '+i),true)).status,200);
 assert.equal((await ok(request('One more'),true)).status,429);assert.equal(calls,20);time=60001;assert.equal((await ok(request('One more'),true)).status,200);
});

test('3B regional snapshots preserve real IDs, typed attributes, source geometry and licences',()=>{
 for(const file of ['helgeland-expansion','lofoten-osm','norway-overview']){
  const raw=JSON.parse(readFileSync(new URL('../public/data/travel-planner/'+file+'.json',import.meta.url),'utf8'));
  const data=readSnapshot(raw);assert.equal(data.length,raw.features.length);assert.equal(new Set(data.map(p=>p.id)).size,data.length);
  assert.ok(data.every(p=>p.verification==='source-record'&&p.region&&p.source.licence==='ODbL 1.0'));
 }
 const data=JSON.parse(readFileSync(new URL('../public/data/travel-planner/lofoten-osm.json',import.meta.url),'utf8')).features;
 assert.ok(data.some(p=>p.geometry?.length>300&&p.attributes.mappedLengthMeters>0));
 assert.ok(data.some(p=>p.kind==='National park reference'&&p.minZoom===4));
});
test('3B importer distinguishes information offices, footways, untrusted numeric fields and regional bounds',()=>{
 const input={retrievedAt:stamp,elements:[
  {type:'node',id:1,lat:68,lon:13,tags:{tourism:'information',information:'board'}},
  {type:'way',id:2,center:{lat:68,lon:13},tags:{highway:'footway',name:'Ferry pavement'},geometry:[{lat:68,lon:13},{lat:68.01,lon:13.01}]},
  {type:'node',id:3,lat:'68',lon:'13',tags:{amenity:'pharmacy'}},
  {type:'node',id:4,lat:68,lon:13,tags:{amenity:'pharmacy',name:'Mapped pharmacy',ele:'unknown'}},
 ]};
 assert.deepEqual(normalizeOsm(input,'helgeland').features,[]);
 const result=normalizeOsm(input,'lofoten').features;assert.equal(result.length,1);assert.equal(result[0].kind,'Pharmacy');assert.equal(result[0].attributes,undefined);
});
test('3B strict snapshot boundary rejects forged IDs, unsafe secondary links, attributes and excessive vertices',()=>{
 const p=osm.features[0];
 for(const patch of [{id:'osm:node/999999'}, {source:{...p.source,licenceUrl:'https://bad.example'}},{otherSources:[{...p.source,url:'javascript:alert(1)'}]},{attributes:{elevationMeters:Infinity}},{geometry:Array(1001).fill([12,66])},{geometry:[['12',66],[12,66]]}])assert.equal(readSnapshot({...osm,features:[{...p,...patch}]}).length,0);
 const [clean]=readSnapshot({...osm,features:[{...p,privateUserId:'not retained'}]});assert.equal(clean.privateUserId,undefined);
});
test('3B dedupe keeps adjacent same-brand businesses and far-apart shared Wikidata references separate',()=>{
 const p=osm.features[0];const a={...p,category:'food',kind:'Cafe',name:'Same brand',wikidata:'Q123'};
 assert.equal(deduplicatePlaces([a,{...a,id:'osm:node/999',coordinates:[a.coordinates[0]+.00001,a.coordinates[1]]}]).length,2);
 const n={...a,category:'nature',kind:'Mountain peak'};
 assert.equal(deduplicatePlaces([n,{...n,id:'osm:node/999'}]).length,2);
 assert.equal(deduplicatePlaces([n,{...n,id:'osm:node/999',coordinates:[14,68]}]).length,2);
 assert.equal(deduplicatePlaces([n,{...n,id:'osm:node/999',name:'Another peak'}]).length,2);
});
test('3B discovery includes crossing trail segments even when their representative point and endpoints are outside',()=>{
 const trail={...osm.features[0],category:'hiking',coordinates:[12,66],minZoom:12,geometry:[[12,66],[13,66]]};
 const query={bounds:{west:12.4,east:12.6,south:65.9,north:66.1},zoom:13,categories:['hiking']};
 assert.equal(discoverPlaces([trail],query).features.length,1);
 assert.equal(discoverPlaces([{...trail,attributes:{footAccess:'no'}}],query).features.length,0);
 assert.equal(discoverPlaces([trail],{...query,zoom:8}).features.length,0);
});
test('3B lazy regional assets are cached/coalesced, never requested by arbitrary viewport or URL input',async()=>{
 let calls=0;const loader=createDiscoveryLoader(async(url,options)=>{calls++;assert.ok(/^\/data\/travel-planner\/[a-z-]+\.json$/.test(url));assert.equal(options.redirect,'error');assert.ok(options.signal);return Response.json(osm)});
 await Promise.all([loader(),loader()]);assert.equal(calls,4);await loader(true);assert.equal(calls,5);await loader(true);assert.equal(calls,5);
 assert.equal(needsLofoten({...bounds,zoom:14}),false);assert.equal(needsLofoten({west:12,east:14,south:67,north:69,zoom:8}),true);assert.equal(needsLofoten({west:12,east:14,south:67,north:69,zoom:4}),false);
});
test('3B asset failure retains other regions, cools down and retries only after bounded recovery',async()=>{
 let time=0,fail=true,calls=0;const loader=createDiscoveryLoader(async url=>{calls++;return url.includes('lofoten')&&fail?new Response('',{status:503}):Response.json(osm)},()=>time);
 let r=await loader(true);assert.ok(r.features.length);assert.deepEqual(r.failed,['lofoten-osm']);assert.equal(calls,5);
 r=await loader(true);assert.equal(calls,5);fail=false;time=5001;r=await loader(true);assert.deepEqual(r.failed,[]);assert.equal(calls,6);
});
test('3B static asset reader bounds actual streamed bytes and rejects partial invalid snapshots',async()=>{
 const tooLarge=createDiscoveryLoader(async()=>new Response('x'.repeat(1500001)));assert.equal((await tooLarge()).features.length,0);
 const bad=createDiscoveryLoader(async()=>Response.json({...osm,features:[{...osm.features[0],id:'forged'}]}));assert.equal((await bad()).failed.length,4);
});

test('3B representative-centre completion retains its actual retrieval time without inventing a new source edit date',()=>{
 const centreAt='2026-12-31T01:35:00Z';const [p]=normalizeOsm({retrievedAt:stamp,centreRetrievedAt:centreAt,elements:[{type:'way',id:12,center:{lon:13,lat:68},timestamp:stamp,tags:{tourism:'hotel',name:'Source hotel'}}]},'lofoten').features;
 assert.equal(p.source.retrievedAt,centreAt);assert.equal(p.source.updatedAt,stamp);
});

test('3B official search client keeps the SSR collection licence and original source dates through validation',async()=>{
 const {searchOfficialPlaces}=await load('search-client');const before=globalThis.fetch;
 try{globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/travel-planner/places');assert.equal(options.method,'POST');return Response.json({features:parseSsr(payload,stamp)})};
  const data=await searchOfficialPlaces('Unique official regression',new AbortController().signal);assert.equal(data.length,1);assert.equal(data[0].source.licence,'CC BY 4.0');assert.equal(data[0].source.retrievedAt,stamp);
 }finally{globalThis.fetch=before}
});
