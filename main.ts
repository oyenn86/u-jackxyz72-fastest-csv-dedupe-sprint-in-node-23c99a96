// Writes the judged artifact: a short Node program (main.mjs) that
// deduplicates a CSV file in one pass. See README.md for the design.
import { mkdirSync, writeFileSync } from "node:fs";

const program = `// main.mjs - one-pass CSV dedupe: header once, first occurrence kept.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
const id=process.argv[2]?? // argv id, else the lone /input/<id>.in
  readdirSync('/input').find(f=>f.endsWith('.in')).slice(0,-3);
let text=readFileSync('/input/'+id+'.in','utf8');
// Ignore one trailing empty line; earlier blank rows are data.
if(text.length>1&&text.endsWith('\\n'))text=text.slice(0,-1);
const seen=new Set(),out=[];
let start=0,header=true;
while(start<text.length){
  let end=text.indexOf('\\n',start);
  if(end<0)end=text.length;
  const line=text.slice(start,end); // whole row, compared as-is
  start=end+1;
  if(header){header=false;out.push(line);continue;}
  // One Set lookup/row: size grows only on a first occurrence.
  const n=seen.size;
  if(seen.add(line).size>n)out.push(line);
}
writeFileSync('/output/'+id+'.out',out.join('\\n')+(out.length?'\\n':''));
`;

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", program);
console.log("entry.txt:", program.length, "chars");
