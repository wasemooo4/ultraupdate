function utCloseMenuSheet(){
 const state=utOpenMenuState;
 if(!state)return;
 utOpenMenuState=null;
 if(state.trigger?.isConnected)state.trigger.setAttribute('aria-expanded','false');
 state.overlay.remove();
 document.removeEventListener('keydown',utMenuKeyHandler,true);
}
function utMenuKeyHandler(e){if(e.key==='Escape'){e.preventDefault();utCloseMenuSheet();}}
function utSyncMenuTrigger(w){
 const trigger=[...widgetGrid.querySelectorAll('[data-ultra-menu]')].find(x=>x.dataset.ultraMenu===String(w.id));
 if(!trigger)return;
 const n=Number(w.value),names=utMenuOptions(w),valid=Number.isInteger(n)&&n>=1&&n<=names.length;
 const label=trigger.querySelector('.ut-menu-trigger-label');
 if(label){label.textContent=valid?names[n-1]:'اختر من القائمة';label.classList.toggle('ut-empty',!valid);}
 trigger.disabled=!names.length;
}
widgetGrid.addEventListener('click',e=>{
 const trigger=e.target.closest('button[data-ultra-menu]');
 if(!trigger||sortMode||trigger.disabled)return;
 e.preventDefault();e.stopPropagation();
 const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>String(x.id)===trigger.dataset.ultraMenu);
 if(!w||w.type!=='dropdown')return;
 if(utOpenMenuState){const same=utOpenMenuState.trigger===trigger;utCloseMenuSheet();if(same)return;}
 const names=utMenuOptions(w);if(!names.length)return;
 const overlay=document.createElement('div');overlay.className='ut-menu-overlay';
 const panel=document.createElement('section');panel.className='ut-menu-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',w.title||'قائمة منسدلة');
 const head=document.createElement('div');head.className='ut-menu-panel-head';
 const heading=document.createElement('div');heading.className='ut-menu-panel-title';heading.textContent=w.title||'اختر من القائمة';
 const note=document.createElement('small');note.className='ut-menu-panel-caption';note.textContent='اختر أحد الخيارات';heading.append(note);
 const close=document.createElement('button');close.type='button';close.className='ut-menu-panel-close';close.textContent='×';close.setAttribute('aria-label','إغلاق القائمة');close.addEventListener('click',utCloseMenuSheet);
 head.append(heading,close);
 const list=document.createElement('div');list.className='ut-menu-panel-list';list.setAttribute('role','radiogroup');list.setAttribute('aria-label','خيارات القائمة');
 names.forEach((name,i)=>{
  const option=document.createElement('button');option.type='button';option.className='ut-menu-option';option.setAttribute('role','radio');option.setAttribute('aria-checked',String(Number(w.value)===i+1));
  const num=document.createElement('span');num.className='ut-menu-option-number';num.textContent=String(i+1);
  const label=document.createElement('span');label.className='ut-menu-option-label';label.textContent=name;
  const check=document.createElement('span');check.className='ut-menu-option-check';check.textContent='✓';check.setAttribute('aria-hidden','true');
  option.append(num,label,check);
  option.addEventListener('click',async()=>{
   if(utOpenMenuState?.busy)return;
   utOpenMenuState.busy=true;
   list.querySelectorAll('button').forEach(b=>b.disabled=true);
   try{
    const sent=await utWriteWidget(w,w.virtualNumber,i+1);
    if(sent){w.value=i+1;save();utSyncMenuTrigger(w);showToast('تم إرسال: '+name);utCloseMenuSheet();}
    else{showToast('تعذر إرسال الخيار إلى الجهاز');}
   }catch(err){showToast('تعذر إرسال الخيار؛ تحقق من الاتصال');}
   finally{if(utOpenMenuState?.overlay===overlay){utOpenMenuState.busy=false;list.querySelectorAll('button').forEach(b=>b.disabled=false);}}
  });
  list.append(option);
 });
 panel.append(head,list);overlay.classList.add('ut-menu-popover');overlay.append(panel);document.body.append(overlay);
 // Position next to the button. Flip above when the lower viewport is too small.
 // Clamp horizontal and vertical bounds on narrow screens, including WebView.
 const anchor=trigger.getBoundingClientRect();
 const vv=window.visualViewport;
 const visibleTop=vv?vv.offsetTop:0;
 const visibleLeft=vv?vv.offsetLeft:0;
 const visibleHeight=vv?vv.height:window.innerHeight;
 const visibleWidth=vv?vv.width:window.innerWidth;
 const safe=8,gap=6;
 const leftEdge=visibleLeft+safe,rightEdge=visibleLeft+visibleWidth-safe;
 const topEdge=visibleTop+safe,bottomEdge=visibleTop+visibleHeight-safe;
 const width=Math.max(160,Math.min(390,Math.max(160,rightEdge-leftEdge),Math.max(anchor.width,245)));
 const popupWidth=Math.min(width,Math.max(1,rightEdge-leftEdge));
 const x=Math.max(leftEdge,Math.min(anchor.right-popupWidth,rightEdge-popupWidth));
 const contentHeight=Math.min(490,76*names.length+55);
 const availableBelow=Math.max(0,bottomEdge-anchor.bottom-gap);
 const availableAbove=Math.max(0,anchor.top-topEdge-gap);
 const openAbove=availableBelow<Math.min(contentHeight,220)&&availableAbove>availableBelow;
 const space=Math.max(80,openAbove?availableAbove:availableBelow);
 const height=Math.min(contentHeight,space,Math.max(80,bottomEdge-topEdge));
 const y=openAbove?Math.max(topEdge,anchor.top-gap-height):Math.min(bottomEdge-height,anchor.bottom+gap);
 panel.style.left=x+'px';panel.style.top=y+'px';panel.style.width=popupWidth+'px';panel.style.height=height+'px';
 utOpenMenuState={overlay,trigger,busy:false};trigger.setAttribute('aria-expanded','true');
 overlay.addEventListener('click',event=>{if(event.target===overlay&&!utOpenMenuState?.busy)utCloseMenuSheet();});
 document.addEventListener('keydown',utMenuKeyHandler,true);
 close.focus({preventScroll:true});
});
widgetGrid.addEventListener("change",e=>{const input=e.target.closest("[data-text-input]");if(!input)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===input.dataset.textInput);if(!w||w.type!=="textInput")return;if(input.dataset.utSentOnEnter==='1'){delete input.dataset.utSentOnEnter;return;}if(w.dataSource!=='other'){w.value=String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));save();}else sendTextInputValue(w,String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120))));});

