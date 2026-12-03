/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["textInput"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const maxLength=Math.max(1,Math.min(512,Number(w.maxLength)||120)),textValue=String(w.value??w.initialValue??"");return `<article class="card widget-card text-input-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><input class="text-input-field" type="text" maxlength="${maxLength}" value="${esc(textValue)}" placeholder="${esc(w.placeholder??"أدخل نص هنا")}" enterkeyhint="send" data-text-input="${id}" aria-label="${title}" autocomplete="off" autocapitalize="sentences" spellcheck="false"><div class="grid-card-spacer"></div></article>`;
 
};
