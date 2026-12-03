/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["inputAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-input-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||'أتمتة المدخلات'}</div>${handles}${actions}</div><button class="ut-relay-widget-face" type="button" data-input-automation-open="${id}"><span aria-hidden="true">⇥</span><small>${Array.isArray(w.inputs)&&w.inputs.length?w.inputs.length+' مداخل':('GPIO '+(Number(w.gpioNumber)||0)+' · V'+(Number(w.virtualNumber)||0))}</small></button></article>`;
  
};
