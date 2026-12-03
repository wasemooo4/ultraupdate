const fs=require('fs');const path=require('path');const vm=require('vm');const assert=require('assert');
const base=path.resolve(__dirname,'..');
async function run(){
 let injections=0, calls=[], failOnce=false;
 const location={href:'https://example.test/app/index.html'};
 const context={window:{},location,URL,console,document:{
  createElement(){return {onload:null,onerror:null,remove(){}}},
  head:{appendChild(node){injections++;queueMicrotask(()=>{
   if(failOnce){failOnce=false;node.onerror();return;}
   for(const name of ['utOpenCloneTemplate','utOpenCloneImport','utOpenProjectAddOptions','utClonePromptFromLink'])context.window[name]=(...args)=>{calls.push([name,...args]);return name+':ok'};
   node.onload();
  })}}
 }};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(base,'core/lazy/clone-dialog-loader.js'),'utf8'),context);
 assert.equal(context.window.utClonePromptFromLink(),undefined);
 assert.equal(injections,0,'regular page load must not request clone module');
 const a=context.window.utOpenCloneTemplate('project'),b=context.window.utOpenCloneImport('UTCLONE1|somecode');
 assert.deepEqual(await Promise.all([a,b]),['utOpenCloneTemplate:ok','utOpenCloneImport:ok']);
 assert.equal(injections,1);
 assert.equal(calls.length,2);
 assert.equal(context.window.utOpenProjectAddOptions(),'utOpenProjectAddOptions:ok');
 assert.equal(injections,1);
 console.log('PASS: startup no fetch, concurrent clone/import single lazy load, preserved methods');
 const context2={window:{},location:{href:'https://example.test/app/index.html?parent=abc'},URL,console,document:{createElement(){return {remove(){}}},head:{appendChild(node){queueMicrotask(()=>{
  for(const name of ['utOpenCloneTemplate','utOpenCloneImport','utOpenProjectAddOptions','utClonePromptFromLink'])context2.window[name]=()=>name+':ok';node.onload();
 })}}}};
 vm.createContext(context2);vm.runInContext(fs.readFileSync(path.join(base,'core/lazy/clone-dialog-loader.js'),'utf8'),context2);
 assert.equal(await context2.window.utClonePromptFromLink(),'utClonePromptFromLink:ok');
 console.log('PASS: parent link auto-start still loads the module');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
