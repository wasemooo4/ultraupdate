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
