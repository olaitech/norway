// Offline, bounded data-quality inventory. Valid coordinates are not independent ground verification.
import fs from 'node:fs';
import { gzipSync } from 'node:zlib';
const files=['helgeland-osm','norway-places','helgeland-expansion','lofoten-osm','norway-overview'];
const distance=(a,b)=>{const r=Math.PI/180,dlat=(a[1]-b[1])*r,dlon=(a[0]-b[0])*r;return 12742017.6*Math.asin(Math.min(1,Math.sqrt(Math.sin(dlat/2)**2+Math.cos(a[1]*r)*Math.cos(b[1]*r)*Math.sin(dlon/2)**2)))};
const counts=(rows,key)=>rows.reduce((a,p)=>(a[key(p)]=(a[key(p)]||0)+1,a),{});
const rows=[],summary=[];
for(const file of files){
 const asset='public/data/travel-planner/'+file+'.json';if(fs.statSync(asset).size>1500000)throw Error('Asset budget exceeded');const text=fs.readFileSync(asset,'utf8');
 const raw=JSON.parse(text),data=raw.features;if(!Array.isArray(data)||data.length>2000)throw Error('Record budget exceeded');
 const ids=new Set();for(const p of data){if(ids.has(p.id))throw Error('Duplicate provider ID inside '+file);ids.add(p.id);
  if(!Array.isArray(p.coordinates)||p.coordinates.length!==2||!p.coordinates.every(Number.isFinite)||p.coordinates[0]<-10||p.coordinates[0]>33||p.coordinates[1]<57||p.coordinates[1]>82)throw Error('Invalid coordinate');
  if(!p.name||!p.source?.id||!p.source.licence||!p.source.retrievedAt||!p.source.url)throw Error('Missing provenance');
 }
 summary.push({file,records:data.length,bytes:Buffer.byteLength(text),gzipBytes:gzipSync(text).length,categories:counts(data,p=>p.category),kinds:counts(data,p=>p.kind??'unknown'),paths:data.filter(p=>p.geometry).length,vertices:data.reduce((n,p)=>n+(p.geometry?.length||0),0),unnamed:data.filter(p=>p.description.includes('No name is supplied')).length,sourceDateMissing:data.filter(p=>!p.source.updatedAt).length,sourceOlderThanTwoYears:data.filter(p=>p.source.updatedAt&&Date.parse(p.source.updatedAt)<Date.now()-2*365.25*86400000).length});
 rows.push(...data);
}
const byId=new Map();for(const p of rows){const previous=byId.get(p.id);if(!previous||Date.parse(p.source.updatedAt??p.source.retrievedAt)>=Date.parse(previous.source.updatedAt??previous.source.retrievedAt))byId.set(p.id,p)}
const unique=[...byId.values()],candidates=[];
for(let i=0;i<unique.length;i++)for(let j=i+1;j<unique.length;j++){
 const a=unique[i],b=unique[j];if(a.category!==b.category||a.kind!==b.kind||a.name.toLocaleLowerCase()!==b.name.toLocaleLowerCase()||a.description.includes('No name is supplied')||b.description.includes('No name is supplied'))continue;
 const metres=distance(a.coordinates,b.coordinates);if(metres<100)candidates.push({a:a.id,b:b.id,name:a.name,metres:Math.round(metres),action:'Keep separate pending manual identity review'});
}
const bounds={west:Math.min(...unique.map(p=>p.coordinates[0])),east:Math.max(...unique.map(p=>p.coordinates[0])),south:Math.min(...unique.map(p=>p.coordinates[1])),north:Math.max(...unique.map(p=>p.coordinates[1]))};
const report={date:new Date().toISOString(),scope:'Offline structural/source inventory only, not individual facility verification',files:summary,uniqueRecords:unique.length,repeatedSourceIdsAcrossAssets:rows.length-unique.length,categories:counts(unique,p=>p.category),kinds:counts(unique,p=>p.kind??'unknown'),bounds,potentialDuplicates:candidates,attribution:'OSM ODbL and Kartverket SSR CC BY remain separate; no tourism text/image redistribution',baselineCounts:{osm:summary[0].records,officialReferences:summary[1].records}};
fs.mkdirSync('output/playwright/travel-planner-phase3b',{recursive:true});fs.writeFileSync('output/playwright/travel-planner-phase3b/data-quality.json',JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({uniqueRecords:report.uniqueRecords,categories:report.categories,repeatedSourceIds:report.repeatedSourceIdsAcrossAssets,potentialDuplicates:candidates.length,assets:summary.map(p=>({file:p.file,records:p.records,unnamed:p.unnamed,old:p.sourceOlderThanTwoYears,paths:p.paths,bytes:p.bytes,gzipBytes:p.gzipBytes}))},null,2));
