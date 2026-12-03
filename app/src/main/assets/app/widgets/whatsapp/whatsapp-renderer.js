/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["whatsapp"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"WhatsApp";
    return `<article class="card widget-card ut-wa-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-wa-face" data-whatsapp-open="${id}" aria-label="إعدادات إشعارات WhatsApp"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 11.6a8.2 8.2 0 0 1-12 7.3L3.5 20l1.2-4.5a8.2 8.2 0 1 1 15.5-3.9Z"/><path d="M8.3 8.5c.4-.5.8-.3 1.1.2l.8 1.3c.2.4.1.6-.3 1l-.5.4c.9 1.5 2 2.5 3.5 3.2l.5-.7c.3-.4.6-.4 1-.2l1.4.7c.5.3.6.7.2 1.2-.7.9-1.8 1.2-3 .7-2.8-1.1-4.9-3.2-5.7-5.9-.3-.8.1-1.5 1-1.9Z"/></svg></span><small>WhatsApp</small></button></article>`;
  
};
