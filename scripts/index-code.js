#!/usr/bin/env node
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const target=process.argv[2]||path.join(root,'index.html');
const output=process.argv[3]||path.join(root,'CODE_INDEX.md');
const source=fs.readFileSync(target,'utf8');
const lines=source.split(/\r?\n/),symbols=new Map(),sections=[];
const patterns=[
 /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/,
 /^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:\([^;]*\)|[A-Za-z_$][\w$]*)\s*=>/,
 /^\s*class\s+([A-Za-z_$][\w$]*)\b/,
 /^\s*(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:\{|\[)/
];
for(let i=0;i<lines.length;i++){
 for(const re of patterns){
  const m=lines[i].match(re);
  if(m){if(!symbols.has(m[1]))symbols.set(m[1],{name:m[1],line:i+1,kind:re.source.includes('class')?'class':re.source.includes('=>')?'arrow':re.source.includes('function')?'function':'data'});break;}
 }
 const section=lines[i].match(/^\s*\/\/\s*(?:={3,}|-{3,}|#{1,3})\s*(.+?)\s*(?:={3,}|-{3,})?\s*$/);
 if(section)sections.push({line:i+1,title:section[1]});
}
const rel=path.relative(root,target).replace(/\\/g,'/');
const out=[
 '# Индекс кода Эльдории','',
 `> Автоматически сгенерировано из \u0060${rel}\u0060. Не редактировать вручную.`,
 `> Строк: ${lines.length}; символов: ${source.length}; найдено символов: ${symbols.size}.`,
 '',
 '## Секции','',
 ...(sections.length?sections.map(x=>`- L${x.line} — ${x.title}`):['- Явных секционных комментариев не найдено.']),
 '',
 '## Символы','',
 '| Имя | Тип | Строка |','|---|---:|---:|',
 ...[...symbols.values()].sort((a,b)=>a.line-b.line).map(x=>`| \u0060${x.name}\u0060 | ${x.kind} | ${x.line} |`),
 '',
 'Обновить: `npm run index`. Получить фрагмент: `npm run slice -- drawHumanoid`.',''
].join('\n');
fs.writeFileSync(output,out);
console.log(`Indexed ${symbols.size} symbols -> ${path.relative(root,output)}`);
