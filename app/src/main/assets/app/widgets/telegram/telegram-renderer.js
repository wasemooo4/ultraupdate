/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["telegram"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const label=title||"Telegram";
    return `<article class="card widget-card ut-tg-widget" ${common}><div class="card-top"><div class="card-title">${label}</div>${handles}${actions}</div><button type="button" class="ut-tg-face" data-telegram-open="${id}" aria-label="الاشتراك بإشعارات Telegram"><svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M21.6 3.2 2.8 10.5c-1.3.5-1.3 1.2-.2 1.5l4.8 1.5 1.9 5.9c.2.7.1.9 1 .9.6 0 .9-.3 1.3-.7l2.4-2.3 5 3.7c.9.5 1.5.2 1.8-.9L23 4.5c.3-1.4-.5-2-1.4-1.3ZM8.2 13.2l10.9-6.9c.5-.3 1-.1.6.3L10.4 15l-.4 3.9-1.8-5.7Z"/></svg></button></article>`;
  
};
