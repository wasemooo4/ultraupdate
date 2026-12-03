const assert=require('assert');const fs=require('fs'),vm=require('vm'),path=require('path');
const app=path.resolve(__dirname,'..');
async function check(feature,names,attr){
 let injections=0,loadFailure=false,calls=[];
 const fakeElement=class Element{closest(s){return s.includes(attr)?{dataset:{relayOpen:'relay-123'}}:null;}};
 const listeners=[];
 const context={console,Element:fakeElement,window:{sortMode:false},document:{
  createElement(){return {remove(){}}},
  head:{appendChild(node){injections++;queueMicrotask(()=>{
   if(loadFailure){loadFailure=false;node.onerror();return;}
   for(const name of names)context.window[name]=(...args)=>{calls.push([name,...args]);return name+':ok'};
   node.onload();
  });}},
  addEventListener(ev,fn,capture){listeners.push({ev,fn,capture})}
 }};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(path.join(app,'core/lazy',feature+'-loader.js'),'utf8'),context);
 assert.equal(injections,0,'must not load at startup');
 const a=context.window[names[0]]('123'),b=context.window[names[1]]('another');
 assert.deepEqual(await Promise.all([a,b]),names.map(n=>n+':ok'));
 assert.equal(injections,1,'concurrent calls must coalesce');
 assert.equal(calls.length,2);
 assert.equal(context.window[names[0]](),names[0]+':ok');
 assert.equal(injections,1);
 // After initial load capture handler must remain inactive.
 let stopped=false;listeners[0].fn({target:new fakeElement(),preventDefault(){},stopPropagation(){stopped=true}});
 assert.equal(stopped,false);
 console.log('PASS',feature,'no startup load, original entry points, coalesced requests, no duplicate click');
}
(async()=>{await check('whatsapp',['utWhatsAppOpenDialog','utAddWhatsAppWidget'],'data-whatsapp-open');await check('relay',['utRelayOpenDialog','utAddRelayWidget'],'data-relay-open');})().catch(e=>{console.error(e);process.exitCode=1});
