const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');const src=fs.readFileSync(path.join(root,'core/widget-renderer-loader.js'),'utf8');
const available=new Set(['folder','terminal','dropdown','gauge','value']);
async function test(){
 const calls=[];let failOnce='';const w={};
 const document={createElement(){return {remove(){}}},head:{appendChild(s){
   calls.push(s.src);const type=[...available].find(t=>s.src.includes('/'+t+'/'+t+'-renderer.js'));
   queueMicrotask(()=>{if(type===failOnce){failOnce='';s.onerror();return;}
     if(!type){s.onerror();return;}w.UTWidgetRenderers[type]=()=>type;s.onload();});
 }}};
 vm.runInNewContext(src,{window:w,document,Promise,Set,Object,console});
 const api=w.UTWidgetRendererLoader;
 assert.deepEqual(Array.from(api.typesFor([{type:'terminal'},{type:'dropdown'},{type:'donutGauge'},{type:'unknown'}])),['terminal','dropdown','gauge','value']);
 assert.equal(api.ready(['terminal']),false);assert.equal(calls.length,0);
 await Promise.all([api.ensure(['terminal','dropdown']),api.ensure(['terminal'])]);
 assert.equal(calls.length,2);assert.equal(api.ready(['terminal','dropdown']),true);
 await api.ensure(['terminal']);assert.equal(calls.length,2);
 failOnce='folder';await assert.rejects(api.ensure(['folder']));await api.ensure(['folder']);
 assert.equal(calls.filter(s=>s.includes('/folder/')).length,2);
 await api.ensure([{type:'value',widgets:[{type:'folder'}]}]);assert.equal(api.ready(['value','folder']),true);
 // New tab loads only its newly needed type; previously loaded types stay cached.
 const countBeforeTab=calls.length;
 await api.ensure([{type:'dropdown'}]);
 assert.equal(calls.length,countBeforeTab);
 await api.ensure([{type:'gauge'}]);
 assert.equal(calls.length,countBeforeTab+1);
 assert.equal(api.ready(['gauge','terminal']),true);
 assert.equal(api.normalize('temperatureDial'),'gauge');
 console.log('PASS per-type lazy renderer, deduplication, retry, nested widgets, gauge family');
}
test().catch(e=>{console.error(e);process.exitCode=1});
