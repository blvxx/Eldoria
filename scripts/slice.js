#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),symbol=process.argv[2],target=process.argv[3]||path.join(root,'index.html');
if(!symbol){console.error('Usage: npm run slice -- <symbol> [file]');process.exit(2)}
const lines=fs.readFileSync(target,'utf8').split(/\r?\n/),e=symbol.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const patterns=[new RegExp('^\\s*(?:async\\s+)?function\\s+\\*?\\s*'+e+'\\s*\\('),new RegExp('^\\s*(?:const|let|var)\\s+'+e+'\\s*='),new RegExp('^\\s*class\\s+'+e+'\\b')];
const start=lines.findIndex(line=>patterns.some(re=>re.test(line)));
if(start<0){console.error('Symbol not found: '+symbol);process.exit(1)}
let depth=0,opened=false,end=start;
for(let i=start;i<lines.length;i++){for(const ch of lines[i]){if(ch==='{'){depth++;opened=true}else if(ch==='}')depth--}end=i;if(opened&&depth<=0)break;if(!opened&&i>start&&/^\s*;?\s*$/.test(lines[i]))break}
console.log(`// ${symbol}: ${path.relative(root,target)}:${start+1}-${end+1}`);console.log(lines.slice(start,end+1).join('\n'));
