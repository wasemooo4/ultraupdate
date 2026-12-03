/* ULTRA TECH V5 — generated widget renderers; edit individual widget renderer sources instead. */
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["folder"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const p=projects.find(p=>String(p.id)===String(activeProjectId));
    return `<article class="card widget-card ut-folder-widget" ${common}><div class="card-top"><div class="card-title">${title||"مجلد"}</div>${handles}<div class="actions"><button class="iconbtn edit-widget-btn" type="button" data-ut-folder-edit="${id}" aria-label="إعدادات المجلد" title="تعديل المجلد">✎</button><button class="iconbtn delete-widget-btn" type="button" onclick="deleteWidget('${id}')" aria-label="حذف المجلد" title="حذف المجلد">×</button></div></div><button type="button" class="ut-folder-face" data-ut-folder-open="${id}" aria-label="فتح المجلد ${title}"><span class="ut-folder-icon" aria-hidden="true"><svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 22a7 7 0 0 1 7-7h15l7 8h18a7 7 0 0 1 7 7v25a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7V22Z" fill="#173C4B" stroke="#47E2C6" stroke-width="2.7"/><path d="M9 31h54" stroke="#70F4DC" stroke-width="2.5"/><path d="M26 44h20M36 34v20" stroke="#32BCA9" stroke-width="2.5" stroke-linecap="round"/></svg></span></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["gpioDefinition"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const input=w.gpioMode!=="OUTPUT",state=!!w.buttonState,accent=/^#[0-9a-fA-F]{6}$/.test(w.onColor||'')?w.onColor:'#27d7b6',pin=Number(w.gpioNumber)||0,vpin=Number(w.virtualNumber)||0;
    const buttonText=input?'INPUT · '+esc(w.gpioMode||'INPUT'):(state?'ON · تشغيل':'OFF · إيقاف');
    return `<article class="card widget-card ut-gpio-widget" ${common}><div class="card-top"><div class="card-title">${title||'GPIO '+pin}</div>${handles}${actions}</div><div class="ut-gpio-widget-face"><span class="ut-gpio-chip">GPIO ${pin} · V${vpin}</span><button type="button" class="ut-gpio-face-button" style="--ut-gpio-accent:${accent}" data-ut-gpio-action="${id}" ${input?'disabled aria-disabled="true"':''}>${buttonText}</button><small>ULTRA TECH · ${input?'DIGITAL INPUT':'DIGITAL OUTPUT'}</small></div></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["inputAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-input-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||'أتمتة المدخلات'}</div>${handles}${actions}</div><button class="ut-relay-widget-face" type="button" data-input-automation-open="${id}"><span aria-hidden="true">⇥</span><small>${Array.isArray(w.inputs)&&w.inputs.length?w.inputs.length+' مداخل':('GPIO '+(Number(w.gpioNumber)||0)+' · V'+(Number(w.virtualNumber)||0))}</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["aiAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||'الأتمتة بالذكاء الاصطناعي'}</div>${handles}${actions}</div><button type="button" class="ut-automation-face" data-ut-ai-open="${id}" aria-label="فتح محادثة الأتمتة"><span style="font-size:32px">✦</span><small>محادثة وتحكم بالقواعد</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["advancedAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-advanced-widget" ${common}><div class="card-top"><div class="card-title">${title||'الأتمتة المتقدمة'}</div>${handles}${actions}</div><button type="button" class="ut-relay-widget-face ut-advanced-widget-face" data-advanced-open="${id}" onclick="event.preventDefault();event.stopPropagation();window.utAdvancedOpenEditor?.();" aria-label="فتح محرر الأتمتة المتقدمة"><span class="ut-face-symbol" aria-hidden="true">⌘</span><small class="ut-advanced-face-name">${title||'الأتمتة المتقدمة'}</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["relayAutomation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-relay-widget" ${common}><div class="card-top"><div class="card-title">${title||"أتمتة الريليهات"}</div>${handles}${actions}</div><button type="button" class="ut-relay-widget-face" data-relay-open="${id}" aria-label="إعداد أتمتة الريليهات"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M7 12h4m2 0h4M12 8v8"/><circle cx="7" cy="12" r="1"/><circle cx="17" cy="12" r="1"/></svg></span><small>${title||'أتمتة الريليهات'}</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["automation"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    return `<article class="card widget-card ut-automation-widget" ${common}><div class="card-top"><div class="card-title">${title||"أتمتة الإشعارات"}</div>${handles}${actions}</div><button type="button" class="ut-automation-face" data-automation-open="${id}" aria-label="إعداد أتمتة الإشعارات"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/><path d="M19 3l2 2m-18 0 2-2"/></svg></span><small>Virtual Pins</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["system"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const key=Object.prototype.hasOwnProperty.call(utSystemNames,w.systemMetric)?w.systemMetric:'wifi';
    const pid=String(projects.find(p=>String(p.id)===String(activeProjectId))?.serverId||activeProjectId||'');
    const state=utSystemStateByProject.get(pid);
    const offline=!state||state.online===false;
    const symbol=key==='wifi'?utWifiSVG(utWifiLevel(state)):(utUnifiedSystemIcons[key]||utViewersSvg);
    return `<article class="card widget-card ut-system-widget${offline?' ut-system-offline':''}" ${common} data-system-metric="${key}"><div class="card-top"><div class="card-title">${title||utSystemNames[key]}</div>${handles}${actions}</div><div class="ut-system-face"><span class="ut-system-symbol${key==='wifi'?' ut-wifi-symbol':''}">${symbol}</span><strong class="ut-system-value">${esc(utSystemValue(state,key))}</strong></div></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["ota"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"تحديث الجهاز";
    return `<article class="card widget-card ut-ota-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-ota-face" data-ota-open="${id}" aria-label="تحديث جهاز ESP عن بعد"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 7v5h-5"/><path d="M4 17v-5h5"/><path d="M5.8 9A7.5 7.5 0 0 1 19.6 7L20 12"/><path d="M18.2 15A7.5 7.5 0 0 1 4.4 17L4 12"/><path d="M12 8v4l2.7 1.6"/></svg></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["whatsapp"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"WhatsApp";
    return `<article class="card widget-card ut-wa-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-wa-face" data-whatsapp-open="${id}" aria-label="إعدادات إشعارات WhatsApp"><span class="ut-face-symbol" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 11.6a8.2 8.2 0 0 1-12 7.3L3.5 20l1.2-4.5a8.2 8.2 0 1 1 15.5-3.9Z"/><path d="M8.3 8.5c.4-.5.8-.3 1.1.2l.8 1.3c.2.4.1.6-.3 1l-.5.4c.9 1.5 2 2.5 3.5 3.2l.5-.7c.3-.4.6-.4 1-.2l1.4.7c.5.3.6.7.2 1.2-.7.9-1.8 1.2-3 .7-2.8-1.1-4.9-3.2-5.7-5.9-.3-.8.1-1.5 1-1.9Z"/></svg></span><small>WhatsApp</small></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["telegram"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"Telegram";
    return `<article class="card widget-card ut-tg-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-tg-face" data-telegram-open="${id}" aria-label="الاشتراك بإشعارات Telegram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M21.6 3.2 2.8 10.5c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.9 5.9c.2.7.1.9 1 .9.6 0 .9-.3 1.3-.7l2.4-2.3 5 3.7c.9.5 1.5.2 1.8-.9L23 4.5c.3-1.4-.5-2-1.4-1.3ZM8.2 13.2l10.9-6.9c.5-.3 1-.1.6.3L10.4 15l-.4 3.9-1.8-5.7Z"/></svg></button></article>`;
  
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["button"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const on=!!w.buttonState;return `<article class="card widget-card control-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top">${handles}</div><button type="button" class="control-toggle" data-control-id="${id}" style="background:${esc(on?w.onColor||"#25c28a":w.offColor||"#596579")};--ut-fixed-button-font:${Math.max(10,Math.min(48,Number(w.buttonFontSize??w.onFontSize??w.offFontSize??35)||35))}px;--ut-button-default-factor:${w.utWidgetValueScale||Number(w.buttonFontSize??w.onFontSize??35)!==35?1:.7}"><span class="ut-button-inner-title">${title}</span><span class="ut-button-state">${esc(on?w.onLabel||"ON":w.offLabel||"OFF")}</span></button><div class="card-foot"><span class="updated">${esc(w.updated||"جاهز للتحكم")}</span>${actions}</div></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["numericInput"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const min=Number.isFinite(Number(w.minValue))?Number(w.minValue):0,max=Number.isFinite(Number(w.maxValue))?Number(w.maxValue):100,precision=Math.max(0,Math.min(6,Number(w.precision)||0)),value=Number.isFinite(Number(w.value))?Number(w.value):(Number(w.initialValue)||0);
  return `<article class="card widget-card numeric-input-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><div class="numeric-input-controls"><button type="button" class="numeric-step-btn" data-numeric-step="-1" data-numeric-id="${id}" aria-label="إنقاص القيمة">−</button><input class="numeric-current" type="text" lang="en" inputmode="decimal" autocomplete="off" spellcheck="false" value="${Number(value).toFixed(precision)}" enterkeyhint="send" data-numeric-value="${id}" aria-label="القيمة الرقمية"><button type="button" class="numeric-step-btn" data-numeric-step="1" data-numeric-id="${id}" aria-label="زيادة القيمة">+</button></div>${w.unit?`<div class="ut-numeric-unit-label">${esc(w.unit)}</div>`:""}<div class="grid-card-spacer"></div></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["dropdown"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const options=utMenuOptions(w),current=Number(w.value);
  return `<article class="card widget-card ut-menu-widget${w.dataSource==='other'?' ut-external-source':''}" ${common}><div class="card-top">${handles}${actions}</div><div class="ut-menu-face-title" title="${title}">${title||'قائمة منسدلة'}</div><button type="button" class="ut-menu-trigger" data-ultra-menu="${id}" aria-haspopup="dialog" aria-expanded="false" aria-label="${title||'قائمة منسدلة'}" ${options.length?'':'disabled'}><span class="ut-menu-trigger-icon" aria-hidden="true">☷</span><span class="ut-menu-trigger-label${Number.isInteger(current)&&current>=1&&current<=options.length?'':' ut-empty'}">${Number.isInteger(current)&&current>=1&&current<=options.length?esc(options[current-1]):'اختر من القائمة'}</span><svg class="ut-menu-trigger-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["textInput"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const maxLength=Math.max(1,Math.min(512,Number(w.maxLength)||120)),textValue=String(w.value??w.initialValue??"");return `<article class="card widget-card text-input-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><input class="text-input-field" type="text" maxlength="${maxLength}" value="${esc(textValue)}" placeholder="${esc(w.placeholder??"أدخل نص هنا")}" enterkeyhint="send" data-text-input="${id}" aria-label="${title}" autocomplete="off" autocapitalize="sentences" spellcheck="false"><div class="grid-card-spacer"></div></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["gauge"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const min=Number.isFinite(Number(w.minValue))?Number(w.minValue):0,max=Number.isFinite(Number(w.maxValue))&&Number(w.maxValue)>min?Number(w.maxValue):100,value=Number.isFinite(Number(w.value))?Number(w.value):min,pct=Math.max(0,Math.min(1,(value-min)/(max-min))),circ=2*Math.PI*43,dash=(circ*.75),offset=dash*(1-pct),precision=Math.max(0,Math.min(3,Number(w.precision)||0)),color=gaugeColorFor(w,pct);
  if(w.type==="waterRing"){
   const liquidY=(100-pct*100).toFixed(2),percent=Math.round(pct*100);
   return `<article class="card widget-card gauge-widget water-ring-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${gaugeCommon} style="${position}--gauge-color:#35cfff;--water-font:${Math.max(16,Math.min(38,Number(w.gaugeFontSize)||24))}px;--grid-scale:${Math.max(.35,Math.min(2.5,Math.min(gw/4,gh/4))).toFixed(2)}"><div class="gauge-tools">${actions}</div>${handles}<div class="gauge-face"><svg class="water-ring-svg" viewBox="0 0 100 100" role="img" aria-label="Water level ${percent}%"><defs><clipPath id="waterClip-${id}"><circle cx="50" cy="50" r="42"/></clipPath><linearGradient id="waterLiquidGradient-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#70edff"/><stop offset=".42" stop-color="#18b9f2"/><stop offset="1" stop-color="#0755b8"/></linearGradient><linearGradient id="waterDropGradient-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#7ceaff"/><stop offset="1" stop-color="#1596e8"/></linearGradient></defs><circle class="water-ring-outer-glow" cx="50" cy="50" r="46"/><circle class="water-ring-glass" cx="50" cy="50" r="43"/><g clip-path="url(#waterClip-${id})"><circle class="water-ring-inner" cx="50" cy="50" r="42"/><rect class="water-ring-liquid" id="water-fill-${id}" x="8" y="${liquidY}" width="84" height="84" fill="url(#waterLiquidGradient-${id})"/><path class="water-ring-wave-back" id="water-wave-back-${id}" d="M5 ${liquidY} Q25 ${Number(liquidY)-3} 45 ${liquidY} T85 ${liquidY} T125 ${liquidY} V100 H5Z"/><path class="water-ring-wave" id="water-wave-${id}" d="M5 ${liquidY} Q25 ${Number(liquidY)-4} 45 ${liquidY} T85 ${liquidY} T125 ${liquidY} V100 H5Z"/><circle class="water-ring-bubble" cx="35" cy="76" r="1.3"/><circle class="water-ring-bubble" cx="68" cy="83" r="1" style="animation-delay:1.1s"/><circle class="water-ring-bubble" cx="56" cy="69" r=".8" style="animation-delay:2s"/></g><path class="water-ring-droplet" d="M50 27 C45 34 39 40 39 47 A11 11 0 0 0 61 47 C61 40 55 34 50 27Z"/><path d="M45 46 Q46 40 50 36" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/></svg><div class="water-ring-percent" id="water-percent-${id}">${esc(value.toFixed(precision))}${w.unit?` ${esc(w.unit)}`:""}</div></div></article>`;
  }
  if(w.type==="temperatureDial"){
   const tempState=pct<.28?"باردة":pct<.68?"معتدلة":"مرتفعة";
   return `<article class="card widget-card gauge-widget temperature-dial-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${gaugeCommon} style="${position}--grid-scale:${Math.max(.35,Math.min(2.5,Math.min(gw/4,gh/4))).toFixed(2)};--gauge-size:${Math.max(12,Math.min(46,Number(w.gaugeFontSize)||24))}px;--thermal-pct:${(pct*100).toFixed(2)}%;--thermal-value-scale:${Math.min(1,6.4/Math.max(1,value.toFixed(precision).length)).toFixed(2)}"><div class="gauge-tools">${actions}</div>${handles}<div class="gauge-face thermal-prism-face"><div class="thermal-main"><div class="thermal-reading-panel"><div class="thermal-reading-line"><span class="gauge-reading" id="gauge-val-${id}">${esc(value.toFixed(precision))}</span><span class="gauge-unit">${esc(w.unit??"")}</span></div><div class="thermal-state" id="thermal-state-${id}">${tempState}</div></div><div class="thermal-scale"><div class="thermal-spectrum-bar"><span class="thermal-spectrum-marker" id="thermal-marker-${id}"></span></div><div class="thermal-footer"><span>${esc(String(max))}</span><span><b>${esc(String(min))}</b></span></div></div></div></div></article>`;
  }
  const donut=w.type==="donutGauge"||w.type==="donutGaugeAlt",variantClass=w.type==="donutGauge"?" donut-gauge-widget":w.type==="donutGaugeAlt"?" donut-gauge-widget donut-gauge-glow-widget":"";const arcPct=donut?pct*100:pct*75;return `<article class="card widget-card gauge-widget${variantClass}${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" ${gaugeCommon} style="${position}--donut-progress:${arcPct.toFixed(2)};--gauge-color:${color};--gauge-size:${Math.max(12,Math.min(46,Number(w.gaugeFontSize)||24))}px;--grid-scale:${Math.max(.35,Math.min(2.5,Math.min(gw/4,gh/4))).toFixed(2)};--gauge-title-size:${Math.max(7,Math.min(13,(Math.max(40,gw-16)/(Math.max(1,title.length)*.62))))}px"><div class="gauge-tools">${actions}</div>${handles}<div class="gauge-face"><svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Gauge ${title}"><circle class="gauge-track" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="${donut?"100 0":"75 25"}" transform="rotate(${donut?"-90":"135"} 50 50)"/><circle class="gauge-progress" cx="50" cy="50" r="45" pathLength="100" stroke-dasharray="${arcPct.toFixed(2)} 100" transform="rotate(${donut?"-90":"135"} 50 50)"/></svg><div class="gauge-value-wrap"><div class="gauge-title">${title}</div><div class="gauge-reading-row"><div class="gauge-reading" id="gauge-val-${id}">${esc(value.toFixed(precision))}</div><div class="gauge-unit" style="--gauge-size:${Math.max(12,Math.min(46,Number(w.gaugeFontSize)||24))}px">${esc(w.unit||"")}</div></div></div></div></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["flower"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const metrics=Array.isArray(w.metrics)?w.metrics.slice(0,8):[];
  const count=Math.max(1,metrics.length);
  const petals=metrics.map((m,i)=>{
   const angle=(360/count)*i;
   return `<button type="button" class="flower-petal" style="--angle:${angle}deg" data-flower-petal="${id}" data-flower-index="${i}" aria-label="${esc(m.label||`قيمة ${i+1}`)}"><small>${esc(m.label||`قيمة ${i+1}`)}</small><strong>${esc(m.value??"—")}${m.unit?` ${esc(m.unit)}`:""}</strong></button>`;
  }).join("");
  const petalSize=flowerNum(w.flowerPetalSize,22,5,60),distance=flowerNum(w.flowerDistance,35,0,70),coreSize=flowerNum(w.flowerCoreSize,19,5,45),valueSize=flowerNum(w.flowerValueSize,14,6,48);
  return `<article class="card widget-card flower-widget ${w.flowerOpen?"is-open":""}${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" data-flower-petal-size="${petalSize}" data-flower-distance="${distance}" data-flower-core-size="${coreSize}" data-flower-value-size="${valueSize}" data-flower-core-text-size="${flowerNum(w.flowerCoreTextSize,12,6,36)}" data-flower-name-size="${flowerNum(w.flowerNameSize,11,6,32)}" ${common}><div class="card-top">${handles}<span class="dot flower-hardware-status-dot" data-flower-status-dot="${id}" ${w.flowerHardwareStatusEnabled?`style="--flower-status-color:${w.flowerHardwareConnected===true?"#22c55e":w.flowerHardwareConnected===false?"#ef4444":"transparent"}"`:"hidden"} aria-label="حالة اتصال الجهاز"></span>${actions}</div><div class="flower-stage"><div class="flower-orbit">${petals}<button type="button" class="flower-core" data-flower-toggle="${id}" aria-label="فتح أو إغلاق ${title}" title="فتح أو إغلاق ${title}">${title}</button></div></div></article>`;
 
};

;
/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["terminal"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const lines=Array.isArray(w.terminalLines)?w.terminalLines:[];return `<article class="card widget-card terminal-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" data-ut-terminal-theme="${["ultra","ocean","graphite"].includes(w.terminalTheme)?w.terminalTheme:"black"}" data-ut-terminal-blend="${w.terminalOpaque===true?"1":"0"}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><div class="terminal-screen" data-terminal-screen="${id}" role="log" aria-live="polite">${terminalLinesHtml(w)}</div><div class="terminal-tools"><button type="button" class="terminal-clear" data-terminal-clear="${id}" aria-label="مسح شاشة Terminal">مسح الشاشة</button></div><div class="terminal-compose"><input class="terminal-command" type="text" enterkeyhint="send" data-terminal-input="${id}" placeholder="اكتب أمراً..." autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="أمر Terminal"><button class="terminal-send" type="button" data-terminal-send="${id}" aria-label="إرسال">➤</button></div></article>`;
 
};

;
/* ULTRA TECH V5: legacy value markup preserved byte-for-byte. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers.value=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;
const valueImage=w.valueImageEnabled===true?utValueImageUrl(w.valueImageUrl):'';
 const imageFit=['contain','cover','fill'].includes(w.valueImageFit)?w.valueImageFit:'contain';
 const imagePosition=['center','top','bottom','left','right'].includes(w.valueImagePosition)?w.valueImagePosition:'center';
 const valueTextPosition=['top-left','top-center','top-right','middle-left','middle-center','middle-right','bottom-left','bottom-center','bottom-right'].includes(w.valueTextPosition)?w.valueTextPosition:'middle-center';
 return `<article class="card widget-card value-widget-card ut-value-text-positioned${valueImage?' ut-value-image-enabled':''}${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" data-widget-id="${id}" data-slot="${slot}" data-grid-size="${size}" data-value-text-position="${valueTextPosition}" style="--c:${widgetStatusColor(w)};--value-size:${Math.max(12,Math.min(48,Number(w.valueFontSize)||24))}px;--grid-scale:${Math.max(.35,Math.min(2.5,Math.min(gw/4,gh/4))).toFixed(2)};--ut-value-img-fit:${imageFit};--ut-value-img-position:${imagePosition};${position}">${valueImage?`<img class="ut-value-image" alt="" aria-hidden="true" loading="eager" decoding="async" src="${esc(valueImage)}"><span class="ut-value-image-error">تعذّر تحميل الصورة — تحقق من الرابط</span>`:''}<div class="card-top"><div class="card-title">${title}</div>${handles}${w.ledIndicatorEnabled?`<span class="dot value-led-dot" id="led-${id}" style="--led-c:${w.ledState===true?"#22c55e":w.ledState===false?"#ef4444":"#64748b"}"></span>`:""}${actions}</div><div class="value-line"><div class="value" id="val-${id}">${esc(w.value??"—")}</div><div class="unit">${esc(w.unit??"")}</div></div><div class="grid-card-spacer"></div></article>`;
};

