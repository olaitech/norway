import assert from 'node:assert/strict';
import { test, after } from 'node:test';
import { mkdtempSync, readFileSync, writeFileSync, unlinkSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';import { join } from 'node:path';import { pathToFileURL } from 'node:url';import ts from 'typescript';
const dir=mkdtempSync(join(tmpdir(),'trips-routing-')),modules=['types','geometry','policy','road-route','routing-server','routing'];
for(const name of modules){const text=readFileSync(new URL('../src/lib/travel-planner/'+name+'.ts',import.meta.url),'utf8');writeFileSync(join(dir,name+'.mjs'),ts.transpileModule(text,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from "\.\/(.*?)"/g,'from "./$1.mjs"'));}
after(()=>{for(const name of modules)unlinkSync(join(dir,name+'.mjs'));rmdirSync(dir)});
const load=name=>import(pathToFileURL(join(dir,name+'.mjs')));
const {parseVegvesen,parseHeigit,validateRoadRoutes,validateRouteStops,routeIndex}=await load('road-route');
const {createRoutingService,routingCapability,routingEndpoints}=await load('routing-server');
const {RoadRoutingClient}=await load('routing');
const {distanceToPathKm}=await load('geometry');
const stamp='2026-12-31T00:00:00Z',points=[[12,66],[12.1,66.1],[12.2,66.1],[12.3,66.2]];
// Invented schema examples, never exposed as real Norwegian road geometry.
const svv={routes:[{type:'FeatureCollection',isObstructed:false,statistic:{totalLength:12345,totalDriveTime:90,totalTime:95,ferryCount:'2'},features:[{type:'Feature',geometry:{type:'LineString',coordinates:points},properties:{time:123,length:456}}]}]};
const ors={type:'FeatureCollection',features:[{type:'Feature',geometry:{type:'LineString',coordinates:points},properties:{summary:{distance:12345,duration:5400},extras:{waytype:{values:[[0,1,1],[1,2,9],[2,3,3]]}}}}]};
const config={provider:'vegvesen',approved:true,username:'synthetic-user',password:'synthetic-password'};
const session='12345678-1234-4234-8234-123456789012';
const req=(changes={},headers={})=>new Request('http://127.0.0.1:3105/api/travel-planner/routes',{method:'POST',headers:{'content-type':'application/json',origin:'http://127.0.0.1:3105',...headers},body:JSON.stringify({coordinates:[points[0],points[3]],session,...changes})});
test('Vegvesen v3 normalizes documented summary units and excludes obstructed routes',()=>{
 const [r]=parseVegvesen(svv,stamp);assert.equal(r.distanceMeters,12345);assert.equal(r.durationSeconds,5700);assert.equal(r.drivingSeconds,5400);assert.equal(r.ferryCount,2);assert.equal(r.parts[0].mode,'unknown');assert.equal(r.provenance,'provider');
 assert.equal(parseVegvesen({routes:[{...svv.routes[0],isObstructed:true}]},stamp).length,0);assert.equal(parseVegvesen({routes:[]},stamp).length,0);
});
test('HeiGIT GeoJSON retains explicit ferry/shuttle ranges and does not convert seconds as minutes',()=>{
 const [r]=parseHeigit(ors,stamp);assert.equal(r.durationSeconds,5400);assert.equal(r.drivingSeconds,null);assert.deepEqual(r.parts.map(p=>p.mode),['road','ferry','road']);assert.deepEqual(r.parts[1].coordinates,[points[1],points[2]]);assert.equal(r.ferryCount,null);
 const bad=structuredClone(ors);bad.features[0].properties.extras.waytype.values=[[0,99,9]];assert.throws(()=>parseHeigit(bad,stamp));
});
test('route model rejects projected coordinates, excessive vertices, invalid metrics and malformed source data',()=>{
 const [r]=parseVegvesen(svv,stamp);assert.equal(validateRoadRoutes([r]).length,1);
 for(const value of [{...r,distanceMeters:-1},{...r,durationSeconds:NaN},{...r,parts:[{...r.parts[0],coordinates:[[236397,6662445],[237667,6675145]]}]},{...r,retrievedAt:'invalid'}])assert.throws(()=>validateRoadRoutes([value]));
 const huge={...r,parts:[{...r.parts[0],coordinates:Array(20001).fill([12,66])}]};assert.throws(()=>validateRoadRoutes([huge]));
 const missing=structuredClone(svv);delete missing.routes[0].statistic.totalLength;assert.equal(parseVegvesen(missing,stamp)[0].distanceMeters,null);
});
test('routing input preserves ordered waypoints and bounds Norwegian-area requests without optimization',()=>{
 assert.deepEqual(validateRouteStops(points),points);
 for(const value of [[],[points[0]],Array(9).fill(points[0]),[[0,0],[12,66]],[[12,66],[12,66]],[[12,Infinity],[13,66]]])assert.throws(()=>validateRouteStops(value));
});
test('road corridor uses actual bends and never creates connecting lines across geometry gaps',()=>{
 const base=parseVegvesen(svv,stamp)[0],route={...base,parts:[{label:'First',mode:'road',coordinates:[[12,66],[12,66.2],[12.5,66.2]]},{label:'Separate',mode:'unknown',coordinates:[[13.5,66.2],[13.6,66.2]]}]};
 const nearby=routeIndex(route);assert.ok(nearby([12.25,66.201],1)<1);assert.equal(nearby([12.25,66],1),null);assert.equal(nearby([13,66.2],5),null);assert.throws(()=>nearby([12,66],26));
});
test('routing access fails closed for missing credentials, unaccepted terms and HeiGIT privacy conditions',()=>{
 assert.equal(routingCapability({provider:'vegvesen',approved:true}).enabled,false);assert.equal(routingCapability({...config,approved:false}).enabled,false);assert.equal(routingCapability(config).enabled,true);
 assert.equal(routingCapability({provider:'heigit',approved:true,apiKey:'synthetic-key'}).enabled,false);assert.equal(routingCapability({provider:'heigit',approved:true,apiKey:'synthetic-key',heigitPrivacyApproved:true}).enabled,true);
});
test('production, cross-site and non-loopback callers cannot trigger provider traffic or expose configuration',async()=>{
 let calls=0;const service=createRoutingService(config,async()=>{calls++;return Response.json(svv)});
 assert.equal((await service(req(),false)).status,404);assert.equal((await service(req({}, {origin:'https://evil.example'}),true)).status,403);assert.equal((await service(req({}, {host:'evil.example'}),true)).status,403);
 const disabled=createRoutingService({...config,approved:false},async()=>{calls++;return Response.json(svv)});const response=await disabled(req(),true);assert.equal(response.status,503);assert.ok(!(await response.text()).includes('synthetic-password'));assert.equal(calls,0);
 const normalized=new Request('http://localhost:3105/api/travel-planner/routes',{headers:{host:'127.0.0.1:3105',origin:'http://127.0.0.1:3105'}});assert.equal((await service(normalized,true)).status,200);
});
test('server validates keys, workspace namespace, body size, coordinate order and content type before spending quota',async()=>{
 let calls=0;const service=createRoutingService(config,async()=>{calls++;return Response.json(svv)});
 for(const changes of [{coordinates:[[0,0],[12,66]]},{session:'fake'},{endpoint:'https://evil.example'},{revision:4},{padding:'x'.repeat(5000)}])assert.equal((await service(req(changes),true)).status,400);
 assert.equal(calls,0);
});
test('Vegvesen uses current authenticated v3 endpoint with explicit WGS84, ordered stops and no redirects',async()=>{
 const service=createRoutingService(config,async(url,options)=>{assert.equal(url.origin+url.pathname,routingEndpoints.vegvesen);assert.ok(!url.pathname.includes('/open/'));assert.ok(!url.pathname.includes('_v2_'));assert.equal(url.searchParams.get('Stops'),'12,66;12.3,66.2');assert.equal(url.searchParams.get('OutputSRS'),'EPSG_4326');assert.equal(url.searchParams.get('IncludeObstructedRoutes'),'false');assert.equal(options.redirect,'error');assert.equal(options.method,'GET');assert.ok(options.headers.Authorization.startsWith('Basic '));assert.ok(options.signal);return Response.json(svv)});
 const response=await service(req(),true);assert.equal(response.status,200);assert.equal(response.headers.get('cache-control'),'no-store');assert.equal((await response.json()).routes[0].durationSeconds,5700);
});
test('HeiGIT uses the new host, raw header key and one bounded ordered request, not a demo or removed endpoint',async()=>{
 const cfg={provider:'heigit',approved:true,apiKey:'synthetic-test-key',heigitPrivacyApproved:true};
 const service=createRoutingService(cfg,async(url,options)=>{assert.equal(url.origin,'https://api.heigit.org');assert.equal(url.pathname,'/openrouteservice/v2/directions/driving-car/geojson');assert.equal(options.headers.Authorization,'synthetic-test-key');assert.equal(options.method,'POST');const body=JSON.parse(options.body);assert.deepEqual(body.coordinates,[points[0],points[3]]);assert.ok(!body.alternative_routes);return Response.json(ors)});assert.equal((await service(req(),true)).status,200);
});
test('identical routes coalesce, cache privately per workspace and expire without rewriting source freshness',async()=>{
 let calls=0,time=0,release;const gate=new Promise(r=>release=r);const service=createRoutingService(config,async()=>{calls++;await gate;return Response.json(svv)},()=>time);
 const a=service(req(),true),b=service(req(),true);await new Promise(r=>setTimeout(r,10));assert.equal((await service(req({coordinates:[points[1],points[3]]}),true)).status,429);release();assert.equal((await a).status,200);await b;const cached=await (await service(req(),true)).json();assert.equal(calls,1);assert.equal(cached.routes[0].retrievedAt,new Date(0).toISOString());
 assert.equal((await service(req({session:'22345678-1234-4234-8234-123456789012'}),true)).status,200);assert.equal(calls,2);time=300001;await service(req(),true);assert.equal(calls,3);
});
test('upstream quotas, authorization failures, malformed responses and oversized bodies never fabricate routes',async()=>{
 for(const upstream of [new Response('',{status:429}),new Response('private error',{status:401}),Response.json({routes:'invalid'}),new Response('x'.repeat(2000001))]){let calls=0;const service=createRoutingService(config,async()=>{calls++;return upstream});const response=await service(req(),true);assert.ok([429,503].includes(response.status));const body=await response.json();assert.notEqual(body.status,'ready');assert.ok(!JSON.stringify(body).includes('private error'));assert.equal(calls,1);assert.equal((await service(req({coordinates:[points[1],points[3]]}),true)).status,429);assert.equal(calls,1);}
});
test('local rate and rolling-day limits count failures as well as successful requests',async()=>{
 let time=0,calls=0;const service=createRoutingService(config,async()=>{calls++;return Response.json(svv)},()=>time);
 for(let i=0;i<100;i++){time=i*61000;assert.equal((await service(req({coordinates:[[12,66],[13+i/1000,66]]}),true)).status,200);}time+=61000;assert.equal((await service(req(),true)).status,429);assert.equal(calls,100);
});
test('default client remains network-free until capability approval and respects caller cancellation',async()=>{
 const client=new RoadRoutingClient();const controller=new AbortController();assert.equal((await client.calculate({coordinates:[points[0],points[3]],revision:1},controller.signal)).status,'unavailable');controller.abort();await assert.rejects(()=>client.calculate({coordinates:[points[0],points[3]],revision:2},controller.signal));
});

test('indexed vector distances match the independent spherical path implementation, including endpoints and bends',()=>{
 const line=[[10,65],[11,65.1],[11.7,66],[12,66]],r={parts:[{coordinates:line,label:'Synthetic accuracy test',mode:'unknown'}]},index=routeIndex(r);
 for(let x=0;x<24;x++)for(let y=0;y<16;y++){const point=[9.8+x*.11,64.9+y*.11];let expected=Infinity;for(let i=1;i<line.length;i++)expected=Math.min(expected,distanceToPathKm(point,[line[i-1],line[i]]));const actual=index(point,25);if(expected<24.99){assert.notEqual(actual,null);assert.ok(Math.abs(expected-actual)<.001);}if(expected>25.01)assert.equal(actual,null);}
});
