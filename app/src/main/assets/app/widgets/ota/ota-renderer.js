/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["ota"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"تحديث الجهاز";
    return `<article class="card widget-card ut-ota-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-ota-face" data-ota-open="${id}" aria-label="تحديث جهاز ESP عن بعد"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.8 9A7.5 7.5 0 0 1 19.6 7L20 12"/><path d="M18.2 15A7.5 7.5 0 0 1 4.4 17L4 12"/><path d="M12 8v4l2.7 1.6"/></svg></button></article>`;
  
};
