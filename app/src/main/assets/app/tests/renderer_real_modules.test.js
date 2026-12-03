'use strict';
// Tests the actual 19 renderer source files via the real on-demand loader.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const {performance}=require('node:perf_hooks');
const app=path.resolve(__dirname,'..');
const names=['folder','gpioDefinition','inputAutomation','aiAutomation','advancedAutomation','relayAutomation','automation','system','ota','whatsapp','telegram','button','numericInput','dropdown','textInput','gauge','flower','terminal','value'];
const fetches=[];
const window={};
const context=vm.createContext({window,document:null,Promise,Set,WeakSet,Object,console});
const document={createElement(){return {remove(){}}},head:{appendChild(el){
  fetches.push(el.src);
  queueMicrotask(()=>{
    const found=/widgets\/([^/]+)\/([^/]+)-renderer\.js/.exec(el.src);
    if(!found||found[1]!==found[2])return el.onerror();
    try{
      vm.runInContext(fs.readFileSync(path.join(app,'widgets',found[1],found[2]+'-renderer.js'),'utf8'),context);
      el.onload();
    }catch(e){console.error(e);el.onerror();}
  });
}}};
context.document=document;
vm.runInContext(fs.readFileSync(path.join(app,'core/widget-renderer-loader.js'),'utf8'),context);
const loader=window.UTWidgetRendererLoader;
async function main(){
  const start=performance.now();
  await loader.ensure(['terminal','dropdown','gauge']);
  assert.equal(fetches.length,3);
  assert.equal(names.filter(n=>typeof window.UTWidgetRenderers[n]==='function').length,3);
  await loader.ensure(['terminal','dropdown']);
  assert.equal(fetches.length,3);
  await loader.ensure(names);
  assert.equal(fetches.length,19);
  for(const name of names)assert.equal(typeof window.UTWidgetRenderers[name],'function',name);
  console.log('PASS real renderer module loader: 3 initial types, reuse, then all 19 types; elapsed:',(performance.now()-start).toFixed(1),'ms');
}
main().catch(e=>{console.error(e);process.exitCode=1});
