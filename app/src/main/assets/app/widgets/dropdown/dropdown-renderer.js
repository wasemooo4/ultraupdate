/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["dropdown"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

  const options=utMenuOptions(w),current=Number(w.value);
  return `<article class="card widget-card ut-menu-widget${w.dataSource==='other'?' ut-external-source':''}" ${common}><div class="card-top">${handles}${actions}</div><div class="ut-menu-face-title" title="${title}">${title||'قائمة منسدلة'}</div><button type="button" class="ut-menu-trigger" data-ultra-menu="${id}" aria-haspopup="dialog" aria-expanded="false" aria-label="${title||'قائمة منسدلة'}" ${options.length?'':'disabled'}><span class="ut-menu-trigger-icon" aria-hidden="true">☷</span><span class="ut-menu-trigger-label${Number.isInteger(current)&&current>=1&&current<=options.length?'':' ut-empty'}">${Number.isInteger(current)&&current>=1&&current<=options.length?esc(options[current-1]):'اختر من القائمة'}</span><svg class="ut-menu-trigger-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button></article>`;
 
};
