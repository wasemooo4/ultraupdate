function utMenuOptions(w){
 return (Array.isArray(w?.menuOptions)?w.menuOptions:[]).filter(v=>typeof v==='string').slice(0,32);
}
function utDropdownEditorRow(name=''){
 const list=document.getElementById('utDropdownOptions');if(list.children.length>=32){showToast('الحد الأقصى 32 خيارًا');return;}
 const row=document.createElement('div');row.className='ut-menu-editor-row';
 const index=document.createElement('span');index.className='ut-menu-editor-index';
 const field=document.createElement('input');field.type='text';field.maxLength=60;field.placeholder='اسم الخيار';field.value=String(name||'');field.setAttribute('aria-label','اسم الخيار');
 const up=document.createElement('button');up.type='button';up.textContent='↑';up.setAttribute('aria-label','تحريك الخيار للأعلى');
 const down=document.createElement('button');down.type='button';down.textContent='↓';down.setAttribute('aria-label','تحريك الخيار للأسفل');
 up.onclick=()=>{const prev=row.previousElementSibling;if(prev){list.insertBefore(row,prev);utMenuRenumber();}};
 down.onclick=()=>{const next=row.nextElementSibling;if(next){list.insertBefore(next,row);utMenuRenumber();}};
 const del=document.createElement('button');del.type='button';del.textContent='×';del.setAttribute('aria-label','حذف الخيار');
 del.onclick=()=>{row.remove();utMenuRenumber();};
 row.append(index,field,up,down,del);list.append(row);utMenuRenumber();
}
function utMenuRenumber(){document.querySelectorAll('#utDropdownOptions .ut-menu-editor-index').forEach((el,i)=>el.textContent=String(i+1));}
function utLoadMenuEditor(options){const list=document.getElementById('utDropdownOptions');list.replaceChildren();const a=options?.length?options:['الخيار الأول','الخيار الثاني'];a.forEach(name=>utDropdownEditorRow(name));}
document.getElementById('utDropdownAddOption').addEventListener('click',()=>utDropdownEditorRow());
function utReadMenuEditor(){return [...document.querySelectorAll('#utDropdownOptions .ut-menu-editor-row input')].map(e=>e.value.trim());}
