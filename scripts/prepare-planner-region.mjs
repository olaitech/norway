// Explicit, offline-only regional preparation. Does not fetch, schedule, activate providers or deploy.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
const args=process.argv.slice(2), region=args[0], input=args[1];
if(!['helgeland','lofoten'].includes(region)||!input||args.some((a,i)=>i>1&&a!=='--replace-reviewed'))throw Error('Usage: node scripts/prepare-planner-region.mjs helgeland|lofoten output/path.json [--replace-reviewed]');
const root=process.cwd(), source=path.resolve(input), output=path.resolve('public/data/travel-planner/'+(region==='helgeland'?'helgeland-expansion':'lofoten-osm')+'.json');
if(!source.startsWith(path.resolve('output')+path.sep)||!source.endsWith('.json')||!fs.lstatSync(source).isFile()||fs.statSync(source).size>8_000_000)throw Error('Input must be a bounded regular JSON file inside output/.');
if(!fs.realpathSync(source).startsWith(fs.realpathSync('output')+path.sep))throw Error('Input resolves outside the allowed local input directory.');
if(fs.existsSync(output)&&!args.includes('--replace-reviewed'))throw Error('Existing snapshot: compare changes and explicitly approve replacement first.');
const scratch=fs.mkdtempSync(path.join(os.tmpdir(),'trips-regional-import-'));
const names=['types','geometry','geographic','snapshot'];
try{
 for(const name of names){const code=fs.readFileSync(path.join(root,'src/lib/travel-planner',name+'.ts'),'utf8');fs.writeFileSync(path.join(scratch,name+'.mjs'),ts.transpileModule(code,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText.replace(/from "\.\/(.*?)"/g,'from "./$1.mjs"'));}
 const {normalizeOsm,readSnapshot}=await import(pathToFileURL(path.join(scratch,'snapshot.mjs')));
 const raw=JSON.parse(fs.readFileSync(source,'utf8')),snapshot=normalizeOsm(raw,region);
 if(!snapshot.features.length||readSnapshot(snapshot).length!==snapshot.features.length)throw Error('Output validation failed; no file written.');
 const previous=fs.existsSync(output)?JSON.parse(fs.readFileSync(output,'utf8')).features:[];
 const old=new Map(previous.map(p=>[p.id,p])), next=new Map(snapshot.features.map(p=>[p.id,p]));
 const delta={added:snapshot.features.filter(p=>!old.has(p.id)).length,changed:snapshot.features.filter(p=>old.has(p.id)&&JSON.stringify(p)!==JSON.stringify(old.get(p.id))).length,removed:previous.filter(p=>!next.has(p.id)).length};
 const serialized=JSON.stringify(snapshot)+'\n';if(Buffer.byteLength(serialized)>1_500_000)throw Error('Output asset budget exceeded; no file written.');
 const temporary=output+'.phase3b.tmp';if(fs.existsSync(temporary))throw Error('Temporary path already exists.');
 fs.writeFileSync(temporary,serialized,{flag:'wx'});fs.renameSync(temporary,output);
 console.log(JSON.stringify({region,inputRecords:raw.elements.length,accepted:snapshot.features.length,notImported:raw.elements.length-snapshot.features.length,delta,bytes:fs.statSync(output).size,networkRequests:0}));
}finally{for(const name of names){const p=path.join(scratch,name+'.mjs');if(fs.existsSync(p))fs.unlinkSync(p)}fs.rmdirSync(scratch)}
