/* ULTRA TECH: one renderer fetch per type, on demand; no server writes. */
(function(root){
 'use strict';
 const SOURCES={"customCode":"./widgets/customCode/custom-code-renderer.js?v=1","folder":"./widgets/folder/folder-renderer.js?v=cd1c184019c1","gpioDefinition":"./widgets/gpioDefinition/gpioDefinition-renderer.js?v=8f030bf90c1e","inputAutomation":"./widgets/inputAutomation/inputAutomation-renderer.js?v=ab2ebb60c8e1","aiAutomation":"./widgets/aiAutomation/aiAutomation-renderer.js?v=75f505103d51","advancedAutomation":"./widgets/advancedAutomation/advancedAutomation-renderer.js?v=5b8f6775fe7d","relayAutomation":"./widgets/relayAutomation/relayAutomation-renderer.js?v=f254cdb11a3c","automation":"./widgets/automation/automation-renderer.js?v=33f653d20c27","system":"./widgets/system/system-renderer.js?v=8fe47d149188","ota":"./widgets/ota/ota-renderer.js?v=222a513dff2a","whatsapp":"./widgets/whatsapp/whatsapp-renderer.js?v=8fe623f456d3","telegram":"./widgets/telegram/telegram-renderer.js?v=f43d230e437d","button":"./widgets/button/button-renderer.js?v=ec433f4ea274","numericInput":"./widgets/numericInput/numericInput-renderer.js?v=6fc52a289b93","dropdown":"./widgets/dropdown/dropdown-renderer.js?v=192e36b1eed2","textInput":"./widgets/textInput/textInput-renderer.js?v=741f8d87db4f","gauge":"./widgets/gauge/gauge-renderer.js?v=9f73eaa41f18","flower":"./widgets/flower/flower-renderer.js?v=01db49964931","terminal":"./widgets/terminal/terminal-renderer.js?v=86fc8c22f5c9","value":"./widgets/value/value-renderer.js?v=ca445530e156"};
 const GAUGE_TYPES=new Set(['gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial']);
 const pending=Object.create(null);
 root.UTWidgetRenderers=root.UTWidgetRenderers||Object.create(null);
 function normalize(type){
   if(GAUGE_TYPES.has(type))return 'gauge';
   return Object.prototype.hasOwnProperty.call(SOURCES,type)?type:'value';
 }
 function typesFor(widgets){
   const found=new Set();
   const seen=new WeakSet();
   const stack=[{items:widgets}];
   while(stack.length){
     const next=stack.pop();
     if(next.widget){
       const w=next.widget;
       if(seen.has(w))continue;
       seen.add(w);
       found.add(normalize(w.type));
       // Process widgets, then children, then items (same as old recursion).
       stack.push({items:w.items},{items:w.children},{items:w.widgets});
     }else{
       const items=next.items;
       if(!Array.isArray(items)||seen.has(items))continue;
       seen.add(items);
       for(let i=items.length-1;i>=0;i--){
         const w=items[i];
         if(w&&typeof w==='object')stack.push({widget:w});
       }
     }
   }
   return [...found];
 }
 function ready(types){
   return (Array.isArray(types)?types:typesFor(types)).every(type=>typeof root.UTWidgetRenderers[normalize(type)]==='function');
 }
 function load(type){
   const t=normalize(type);
   if(typeof root.UTWidgetRenderers[t]==='function')return Promise.resolve();
   if(pending[t])return pending[t];
   pending[t]=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     script.src=SOURCES[t];script.async=true;
     script.onload=()=>{
       if(typeof root.UTWidgetRenderers[t]==='function')resolve();
       else{script.remove();reject(new Error('Incomplete renderer '+t));}
     };
     script.onerror=()=>{script.remove();reject(new Error('Renderer fetch failed '+t));};
     document.head.appendChild(script);
   }).catch(err=>{delete pending[t];throw err;});
   return pending[t];
 }
 function ensure(widgetsOrTypes){
   const types=Array.isArray(widgetsOrTypes)&&widgetsOrTypes.every(v=>typeof v==='string')?widgetsOrTypes:typesFor(widgetsOrTypes);
   return Promise.all(types.map(load)).then(()=>undefined);
 }
 root.UTWidgetRendererLoader=Object.freeze({ready,ensure,typesFor,normalize});
})(window);
