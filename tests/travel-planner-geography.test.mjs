import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const dir = mkdtempSync(join(tmpdir(), 'trips-geography-'));
const modules = ['types','geometry','geographic','snapshot','discovery','policy','search-server'];
for (const name of modules) {
 const source = readFileSync(new URL('../src/lib/travel-planner/' + name + '.ts', import.meta.url), 'utf8');
 writeFileSync(join(dir,name+'.mjs'),ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from "\.\/(.*?)"/g,'from "./$1.mjs"'));
}
after(() => { for (const name of modules) unlinkSync(join(dir,name+'.mjs')); rmdirSync(dir); });
const load = name => import(pathToFileURL(join(dir,name+'.mjs')));
const { parseSsr, searchText, matchPlaces, deduplicatePlaces } = await load('geographic');
const { readSnapshot, normalizeOsm } = await load('snapshot');
const { discoverPlaces } = await load('discovery');
const { createPlaceSearch } = await load('search-server');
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
