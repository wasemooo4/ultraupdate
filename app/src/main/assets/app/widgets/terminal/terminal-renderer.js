/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["terminal"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const lines=Array.isArray(w.terminalLines)?w.terminalLines:[];return `<article class="card widget-card terminal-widget${w.dataSource==="other"?" ut-external-source"+(w.connected===true?" ut-status-online":w.connected===false?" ut-status-offline":""):""}" data-ut-terminal-theme="${["ultra","ocean","graphite"].includes(w.terminalTheme)?w.terminalTheme:"black"}" data-ut-terminal-blend="${w.terminalOpaque===true?"1":"0"}" ${common}><div class="card-top"><div class="card-title">${title}</div>${handles}${actions}</div><div class="terminal-screen" data-terminal-screen="${id}" role="log" aria-live="polite">${terminalLinesHtml(w)}</div><div class="terminal-tools"><button type="button" class="terminal-clear" data-terminal-clear="${id}" aria-label="مسح شاشة Terminal">مسح الشاشة</button></div><div class="terminal-compose"><input class="terminal-command" type="text" enterkeyhint="send" data-terminal-input="${id}" placeholder="اكتب أمراً..." autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="أمر Terminal"><button class="terminal-send" type="button" data-terminal-send="${id}" aria-label="إرسال">➤</button></div></article>`;
 
};
