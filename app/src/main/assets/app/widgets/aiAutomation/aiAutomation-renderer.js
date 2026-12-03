/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["aiAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||'الأتمتة بالذكاء الاصطناعي'}</div>${handles}${actions}</div><button type="button" class="ut-automation-face" data-ut-ai-open="${id}" aria-label="فتح محادثة الأتمتة"><span style="font-size:32px">✦</span><small>محادثة وتحكم بالقواعد</small></button></article>`;
  
};
