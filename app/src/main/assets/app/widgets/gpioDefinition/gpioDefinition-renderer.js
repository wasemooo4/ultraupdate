/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["gpioDefinition"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const input=w.gpioMode!=="OUTPUT",state=!!w.buttonState,accent=/^#[0-9a-fA-F]{6}$/.test(w.onColor||'')?w.onColor:'#27d7b6',pin=Number(w.gpioNumber)||0,vpin=Number(w.virtualNumber)||0;
    const buttonText=input?'INPUT · '+esc(w.gpioMode||'INPUT'):(state?'ON · تشغيل':'OFF · إيقاف');
    return `<article class="card widget-card ut-gpio-widget" ${common}><div class="card-top"><div class="card-title">${title||'GPIO '+pin}</div>${handles}${actions}</div><div class="ut-gpio-widget-face"><span class="ut-gpio-chip">GPIO ${pin} · V${vpin}</span><button type="button" class="ut-gpio-face-button" style="--ut-gpio-accent:${accent}" data-ut-gpio-action="${id}" ${input?'disabled aria-disabled="true"':''}>${buttonText}</button><small>ULTRA TECH · ${input?'DIGITAL INPUT':'DIGITAL OUTPUT'}</small></div></article>`;
  
};
