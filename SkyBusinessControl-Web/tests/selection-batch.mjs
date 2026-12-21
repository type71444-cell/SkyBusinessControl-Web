import assert from 'node:assert/strict';
import {readFile,writeFile,unlink} from 'node:fs/promises';
import ts from 'typescript';
const source=await readFile(new URL('../src/selection.tsx',import.meta.url),'utf8');
const generated=new URL('./.selection-test-temp.mjs',import.meta.url);
await writeFile(generated,ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ES2022,jsx:ts.JsxEmit.React}}).outputText);
try{
const {SelectionStore}=await import(generated.href);
const calls=[],beacons=[];
const s=new SelectionStore('100',async(path,body)=>{assert.equal(path,'ui-state');calls.push(body);return body.changes?{ok:true}:{values:{'ui.page':'home'}}});
globalThis.fetch=async(path,opts)=>{beacons.push(JSON.parse(opts.body));return new Response('{}')};
await s.load();
s.set('ui.page','funnel','home');s.set('ui.page','metrika','home');s.set('ui.light',true,false);
assert.equal(calls.length,1);await new Promise(r=>setTimeout(r,800));assert.equal(calls.length,2);assert.deepEqual(calls[1].changes,{'ui.page':'metrika','ui.light':true});
s.set('ui.page','funnel','home');s.keepalive();s.keepalive();assert.equal(beacons.length,1);
await s.drain();assert.equal(calls.at(-1).changes['ui.page'],'funnel');s.dispose();
console.log('Selection: debounce, coalescing, keepalive deduplication, drain passed');
}finally{await unlink(generated)}
