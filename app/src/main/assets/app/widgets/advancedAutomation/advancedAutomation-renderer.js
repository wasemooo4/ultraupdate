/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["advancedAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-advanced-widget" ${common}><div class="card-top"><div class="card-title">${title||'الأتمتة المتقدمة'}</div>${handles}${actions}</div><button type="button" class="ut-relay-widget-face ut-advanced-widget-face" data-advanced-open="${id}" onclick="event.preventDefault();event.stopPropagation();window.utAdvancedOpenEditor?.();" aria-label="فتح محرر الأتمتة المتقدمة"><span class="ut-face-symbol" aria-hidden="true">⌘</span><small class="ut-advanced-face-name">${title||'الأتمتة المتقدمة'}</small></button></article>`;
  
};
