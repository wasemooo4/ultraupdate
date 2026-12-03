/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["button"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const on=!!w.buttonState;return `<article class="card widget-card control-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top">${handles}</div><button type="button" class="control-toggle" data-control-id="${id}" style="background:${esc(on?w.onColor||"#25c28a":w.offColor||"#596579")};--ut-fixed-button-font:${Math.max(10,Math.min(48,Number(w.buttonFontSize??w.onFontSize??w.offFontSize??35)||35))}px;--ut-button-default-factor:${w.utWidgetValueScale||Number(w.buttonFontSize??w.onFontSize??35)!==35?1:.7}"><span class="ut-button-inner-title">${title}</span><span class="ut-button-state">${esc(on?w.onLabel||"ON":w.offLabel||"OFF")}</span></button><div class="card-foot"><span class="updated">${esc(w.updated||"جاهز للتحكم")}</span>${actions}</div></article>`;
 
};
