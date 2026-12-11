#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),[targetArg,patchArg]=process.argv.slice(2);
if(!targetArg||!patchArg){console.error('Usage: npm run patch -- index.html patches/change.patch');process.exit(2)}
const target=path.resolve(root,targetArg),patchPath=path.resolve(root,patchArg);
if(!target.startsWith(root+path.sep)||!patchPath.startsWith(root+path.sep))throw new Error('Target and patch must stay inside the project directory.');
const original=fs.readFileSync(target,'utf8'),patch=fs.readFileSync(patchPath,'utf8');
const blocks=[...patch.matchAll(/<<<<<<< SEARCH\r?\n([\s\S]*?)\r?\n=======\r?\n([\s\S]*?)\r?\n>>>>>>> REPLACE/g)];
if(!blocks.length||blocks.length!==(patch.match(/<<<<<<< SEARCH/g)||[]).length)throw new Error('Patch has no complete SEARCH/REPLACE blocks.');
let updated=original;
for(let i=0;i<blocks.length;i++){const search=blocks[i][1],replace=blocks[i][2],count=updated.split(search).length-1;if(!search||count!==1)throw new Error(`Block ${i+1}: SEARCH must be nonempty and occur exactly once (found ${count}). Nothing written.`);updated=updated.replace(search,replace)}
const backupDir=path.join(root,'backups');fs.mkdirSync(backupDir,{recursive:true});
const stamp=new Date().toISOString().replace(/[:.]/g,'-'),backup=path.join(backupDir,path.basename(target)+'.'+stamp+'.bak'),temp=target+'.patch-tmp';
fs.copyFileSync(target,backup);fs.writeFileSync(temp,updated);fs.renameSync(temp,target);
function run(args,input){const r=spawnSync(process.execPath,args,{cwd:root,encoding:'utf8',input});if(r.stdout)process.stdout.write(r.stdout);if(r.stderr)process.stderr.write(r.stderr);return r.status===0}
let ok=true;
if(target.toLowerCase().endsWith('.html')){const scripts=[...updated.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(x=>x[1]).filter(x=>x.trim());ok=scripts.length>0&&scripts.every(js=>run(['--check','-'],js))}
if(ok){const r=spawnSync(process.platform==='win32'?'npm.cmd':'npm',['test'],{cwd:root,encoding:'utf8',stdio:'inherit'});ok=r.status===0}
if(!ok){fs.copyFileSync(backup,target);fs.rmSync(backup,{force:true});console.error('Validation failed; original restored.');process.exit(1)}
console.log(`Applied ${blocks.length} block(s). Backup: ${path.relative(root,backup)}`);
