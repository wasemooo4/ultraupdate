// Executes actual lazy loader source in a minimal DOM harness; no app/network needed.
const fs=require('fs');const path=require('path');const vm=require('vm');const assert=require('assert');
const base=path.resolve(__dirname,'..');
async function test(which,entry,invocation){
 let injects=0, realCalls=0, captured=[], fail=false;
 const fakeDocument={head:{appendChild(node){injects++;queueMicrotask(()=>{
  if(fail){node.onerror();return;}
  context.window[entry]=async (...args)=>{realCalls++;captured.push(args);return 'worked';};
  node.onload();
 });}},createElement(){return {src:'',async:false,onload:null,onerror:null}},addEventListener(){}};
 const context={window:{},document:fakeDocument,console,setTimeout,clearTimeout,Element:class{}};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(base,which),'utf8'),context);
 assert.equal(typeof context.window[entry],'function');
 const results=await Promise.all([invocation(context),invocation(context)]);
 assert.deepEqual(results,['worked','worked']);
 assert.equal(injects,1,'load only once');assert.equal(realCalls,2);
 assert.equal(typeof fakeDocument.head.appendChild,'function');
 console.log('PASS',which,'one load, two invocations');
}
(async()=>{
 await test('core/lazy/ai-dialog-loader.js','utAIOpenDialog',c=>c.window.utAIOpenDialog('widget-id'));
 await test('core/lazy/gpio-acceptance-loader.js','utCheckGPIOAcceptance',c=>c.window.utCheckGPIOAcceptance('project-id',{preview:true}));
})().catch(err=>{console.error(err);process.exitCode=1;});
