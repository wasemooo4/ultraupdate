/* ULTRA TECH: project settings layout only; existing save and data handlers remain intact. */
(()=>{'use strict';
 const css=`
 #projectEditor #projectForm{display:flex;flex-direction:column;min-height:0}
 #projectEditor #projectForm > .form-actions{position:sticky!important;bottom:0!important;z-index:20!important;display:flex!important;visibility:visible!important;opacity:1!important;background:#101827;padding:12px 8px calc(12px + env(safe-area-inset-bottom,0px));margin-top:14px;border-top:1px solid #35516d;flex-shrink:0}
 #projectEditor #projectForm > .form-actions button[type="submit"]{display:inline-flex!important;visibility:visible!important;opacity:1!important;flex:1;justify-content:center}
 #projectEditor #projectForm > .form-actions #cancelProject{flex:0 0 auto}
 #projectAdvancedFields .ut-project-global-size{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;visibility:visible!important}
 #projectAdvancedFields .ut-project-global-size>.field{display:block!important;visibility:visible!important}
 #projectExtraMetrics .ut-project-metric-fields{display:grid!important;grid-template-columns:minmax(145px,1.3fr) minmax(145px,1.2fr) minmax(115px,1fr) minmax(155px,1.3fr);gap:9px;align-items:end}
 #projectExtraMetrics .ut-project-metric-fields>.field{min-width:0;margin:0}
 #projectExtraMetrics .ut-project-metric-fields>.field input,#projectExtraMetrics .ut-project-metric-fields>.field select,#projectExtraMetrics .ut-project-metric-fields>.field button{max-width:100%;box-sizing:border-box}
 #projectExtraMetrics .ut-project-metric-fields>.ut-metric-other-fields{grid-column:1/-1}
 @media(max-width:650px){#projectExtraMetrics .ut-project-metric-fields{grid-template-columns:repeat(4,minmax(130px,1fr));overflow-x:auto;overscroll-behavior-x:contain;padding-bottom:8px}#projectExtraMetrics .ut-project-metric-fields>.ut-metric-other-fields{min-width:100%}}
 `;
 const style=document.createElement('style');style.id='ut-project-settings-layout-v1';style.textContent=css;document.head.appendChild(style);
 const rowOrder=['[data-project-metric-name]','[data-project-metric-source]','[data-project-metric-pin]','[data-project-metric-suffix]'];
 function reorder(){
  document.querySelectorAll('#projectExtraMetrics .ut-project-metric-fields').forEach(grid=>{
   if(grid.dataset.utLayoutV1)return;
   const fields=rowOrder.map(sel=>grid.querySelector(sel)?.closest('.field'));
   if(fields.some(x=>!x))return;
   for(let i=fields.length-1;i>=0;i--)grid.prepend(fields[i]);
   grid.dataset.utLayoutV1='1';
  });
 }
 function setup(){
  const list=document.getElementById('projectExtraMetrics');if(!list)return;
  reorder();new MutationObserver(reorder).observe(list,{childList:true,subtree:true});
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',setup,{once:true});else setup();
})();
