/* ULTRA TECH V5: exact legacy widget markup extracted without changes. */
window.UTWidgetRenderers=window.UTWidgetRenderers||Object.create(null);
window.UTWidgetRenderers["folder"]=function(w,context){
const {id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions}=context;

    const p=projects.find(p=>String(p.id)===String(activeProjectId));
    return `<article class="card widget-card ut-folder-widget" ${common}><div class="card-top"><div class="card-title">${title||"مجلد"}</div>${handles}<div class="actions"><button class="iconbtn edit-widget-btn" type="button" data-ut-folder-edit="${id}" aria-label="إعدادات المجلد" title="تعديل المجلد">✎</button><button class="iconbtn delete-widget-btn" type="button" onclick="deleteWidget('${id}')" aria-label="حذف المجلد" title="حذف المجلد">×</button></div></div><button type="button" class="ut-folder-face" data-ut-folder-open="${id}" aria-label="فتح المجلد ${title}"><span class="ut-folder-icon" aria-hidden="true"><svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9 22a7 7 0 0 1 7-7h15l7 8h18a7 7 0 0 1 7 7v25a7 7 0 0 1-7 7H16a7 7 0 0 1-7-7V22Z" fill="#173C4B" stroke="#47E2C6" stroke-width="2.7"/><path d="M9 31h54" stroke="#70F4DC" stroke-width="2.5"/><path d="M26 44h20M36 34v20" stroke="#32BCA9" stroke-width="2.5" stroke-linecap="round"/></svg></span></button></article>`;
  
};
