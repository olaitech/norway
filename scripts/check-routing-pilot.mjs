// Bounded local smoke check. Credentials remain exclusively in the Next server.
import { readFileSync } from 'node:fs';
const origin=new URL(process.env.CHECK_ROUTING_ORIGIN??'http://127.0.0.1:3105');
if(!['localhost','127.0.0.1','[::1]'].includes(origin.hostname)||!['http:','https:'].includes(origin.protocol)||origin.username||origin.password||origin.pathname!=='/'||origin.search||origin.hash)throw new Error('Use a loopback development origin only.');
const endpoint=new URL('/api/travel-planner/routes',origin);
const capabilityResponse=await fetch(endpoint,{signal:AbortSignal.timeout(6000),headers:{Origin:origin.origin}});
const capability=await capabilityResponse.json();
if(!capabilityResponse.ok||capability.enabled!==true){console.log('BLOCKED: local routing access is not enabled. No route requests sent. Complete owner setup in docs/travel-planner-phase4a.md.');process.exitCode=2;}else{
 const towns=JSON.parse(readFileSync(new URL('../public/data/travel-planner/norway-places.json',import.meta.url),'utf8')).features;
 const pois=JSON.parse(readFileSync(new URL('../public/data/travel-planner/helgeland-osm.json',import.meta.url),'utf8')).features;
 const town=name=>{const p=towns.find(p=>p.name===name);if(!p)throw new Error('Missing official pilot reference: '+name);return p.coordinates};
 const poi=id=>{const p=pois.find(p=>p.id===id);if(!p)throw new Error('Missing mapped ferry reference.');return p.coordinates};
 const cases=[{name:'Helgeland: Brønnøysund–Sandnessjøen',coordinates:[town('Brønnøysund'),town('Sandnessjøen')]},{name:'Fv17-region ordered pilot: Brønnøysund–Sandnessjøen–Nesna–Bodø',coordinates:['Brønnøysund','Sandnessjøen','Nesna','Bodø'].map(town)},{name:'Mapped ferry candidate: Tjøtta–Forvik (vehicle access requires manual review)',coordinates:[poi('osm:node/892947124'),poi('osm:node/1633263097')],ferry:true}];
 const session=crypto.randomUUID();let failed=false;
 for(const item of cases){const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json',Origin:origin.origin},body:JSON.stringify({coordinates:item.coordinates,session}),signal:AbortSignal.timeout(13000)});const data=await response.json();
  const valid=response.ok&&data.status==='ready'&&Array.isArray(data.routes)&&data.routes.length>0&&data.routes.every(r=>r.provenance==='provider'&&Number.isFinite(Date.parse(r.retrievedAt))&&Array.isArray(r.parts)&&r.parts.length&&r.parts.every(p=>Array.isArray(p.coordinates)&&p.coordinates.length>=2&&p.coordinates.every(c=>Array.isArray(c)&&c.length===2&&c.every(Number.isFinite)&&Math.abs(c[0])<=180&&Math.abs(c[1])<=90)));
  const ferryMarked=!item.ferry||valid&&data.routes.some(r=>r.ferryCount>0||r.parts.some(p=>p.mode==='ferry'));
  console.log(JSON.stringify({case:item.name,status:valid&&ferryMarked?'RESPONSE CONTRACT PASS — manual road/ferry review still required':'BLOCKED OR REVIEW REQUIRED',httpStatus:response.status,routeCount:valid?data.routes.length:0,provider:capability.provider}));if(!valid||!ferryMarked)failed=true;
  if(response.status===429){console.log('Stopped on provider/local quota; no retry or provider switch.');break;}
 }
 process.exitCode=failed?1:0;
 console.log('This checks response contracts, not whether the route actually follows Fv17, vehicle access, current road safety, ferry timetables or waiting time. Inspect these manually.');
}
