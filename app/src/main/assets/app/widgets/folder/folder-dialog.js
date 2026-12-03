function utCloseFolder(clearSelection=true){
 if(utFolderOverlay){
  for(const card of (utFolderOverlay.isConnected?[...utFolderOverlay.querySelectorAll('.widget-card[data-ut-folder-member]')]:[])){
   card.style.gridColumn=card.dataset.utFolderOldColumn||'';
   card.style.gridRow=card.dataset.utFolderOldRow||'';
   delete card.dataset.utFolderOldColumn;delete card.dataset.utFolderOldRow;
   widgetGrid.appendChild(card);
  }
  utFolderOverlay.remove();utFolderOverlay=null;
 }
 if(clearSelection){utFolderOpenId=null;utFolderOpenProject=null;}
}
function utOpenFolder(id,restoring=false){
 const p=utFolderProject(),folder=p?.widgets?.find(w=>w.type==='folder'&&String(w.id)===String(id));
 if(!p||!folder)return;
 utCloseFolder(false);
 utFolderOpenId=String(id);utFolderOpenProject=String(activeProjectId);
 const overlay=document.createElement('div');overlay.className='ut-folder-backdrop';overlay.setAttribute('role','presentation');
 const panel=document.createElement('section');panel.className='ut-folder-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',folder.title||'مجلد');
 const head=document.createElement('div');head.className='ut-folder-head';
 const name=document.createElement('strong');name.textContent=folder.title||'مجلد';
 const close=document.createElement('button');close.type='button';close.className='ut-folder-x';close.textContent='×';close.setAttribute('aria-label','إغلاق المجلد');close.onclick=()=>utCloseFolder();
 head.append(name,close);panel.append(head);
 const content=document.createElement('div');content.className='ut-folder-items';
 const members=(p.widgets||[]).filter(w=>w.type!=='folder'&&String(w.folderId)===String(folder.id));
 for(const w of members){
  let card=[...widgetGrid.children].find(node=>node.classList?.contains('widget-card')&&String(node.dataset.widgetId)===String(w.id));
  if(!card){const holder=document.createElement('div');holder.innerHTML=gridWidgetMarkup(w);card=holder.firstElementChild;}
  if(!card)continue;
  card.dataset.utFolderOldColumn=card.style.gridColumn;
  card.dataset.utFolderOldRow=card.style.gridRow;
  const geom=utFolderMemberPlacement(p,folder.id,w);
  card.style.gridColumn=`${geom.x+1}/span ${geom.width}`;
  card.style.gridRow=`${geom.y+1}/span ${geom.height}`;
  content.appendChild(card);
 }
 if(!members.length){const empty=document.createElement('p');empty.className='ut-folder-empty';empty.textContent='المجلد فارغ. في وضع ترتيب المؤشرات اسحب إليه مؤشرات من الشبكة.';content.appendChild(empty);}
 if(sortMode){content.classList.add('ut-folder-arrange-items');for(const card of content.querySelectorAll('.widget-card')){const grip=document.createElement('button');grip.className='ut-folder-remove-grip';grip.type='button';grip.textContent='✥';grip.title='اسحب لتحريك المؤشر داخل المجلد، أو أفلته خارج النافذة لإخراجه';grip.setAttribute('aria-label','تحريك المؤشر داخل المجلد أو إخراجه');card.append(grip);grip.addEventListener('pointerdown',utStartFolderGripDrag,{passive:false});}}
 panel.append(content);overlay.append(panel);
 overlay.addEventListener('pointerdown',e=>{if(e.target===overlay)utCloseFolder();});
 // Keep the popup inside widgetGrid, so all existing delegated controls (Button, Input, etc.) continue to work.
 widgetGrid.append(overlay);utFolderOverlay=overlay;
 if(!restoring)close.focus();
}
let utFolderEditor=null;
function utEditFolder(folderId){
 const p=utFolderProject();if(!p||p.utAccess==='view'||p.utParentLinked){showToast('ليس لديك صلاحية تعديل التصميم');return;}
 const existing=folderId?p.widgets.find(w=>w.type==='folder'&&String(w.id)===String(folderId)):null;
 utCloseFolder();
 if(utFolderEditor?.isConnected)utFolderEditor.remove();
 const dialog=document.createElement('dialog');dialog.className='ut-folder-editor';dialog.setAttribute('dir','rtl');
 const title=document.createElement('h3');title.textContent=existing?'إعدادات المجلد':'إضافة مجلد للمؤشرات';
 const label=document.createElement('label');label.textContent='اسم المجلد';label.setAttribute('for','utFolderName');
 const name=document.createElement('input');name.type='text';name.id='utFolderName';name.maxLength=50;name.required=true;name.value=existing?.title||'مجلد جديد';
 const hint=document.createElement('p');hint.textContent='لنقل المؤشرات وإخراجها استخدم السحب والإفلات في وضع ترتيب المؤشرات.';
 const buttons=document.createElement('div');buttons.className='ut-folder-editor-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='إلغاء';cancel.onclick=()=>dialog.close();
 const submit=document.createElement('button');submit.type='button';submit.textContent='حفظ المجلد';submit.className='ut-folder-save';
 submit.onclick=()=>{
  const value=name.value.trim();if(!value){name.focus();return;}
  const item=existing||{id:'folder-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),type:'folder',title:value,slot:(p.widgets||[]).length,virtualNumber:null,dataSource:'ultra'};
  if(!existing){preserveGridGeometry(item,null,p);p.widgets.push(item);}
  item.title=value;
  save();dialog.close();render();
  showToast('تم تحديث المجلد؛ جارٍ حفظ التصميم على السيرفر');
 };
 buttons.append(cancel,submit);dialog.append(title,label,name,hint,buttons);document.body.append(dialog);utFolderEditor=dialog;
 dialog.addEventListener('close',()=>{dialog.remove();if(utFolderEditor===dialog)utFolderEditor=null;},{once:true});
 dialog.showModal();name.focus();
}
