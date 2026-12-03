
(function(){
 const header=document.querySelector('body>header');
 function syncHeaderHeight(){
  if(!header)return;
  const height=Math.max(40,Math.ceil(header.getBoundingClientRect().height));
  document.documentElement.style.setProperty('--ut-sticky-header-height',height+'px');
 }
 if(header){syncHeaderHeight();window.addEventListener('resize',syncHeaderHeight,{passive:true});if(window.ResizeObserver)new ResizeObserver(syncHeaderHeight).observe(header);}
 const editor=document.getElementById('widgetEditor');
 ['utWidgetValueScale','utWidgetTextScale'].forEach(id=>{
  const select=document.getElementById(id);if(!select)return;
  const holder=document.createElement('div');holder.className='ut-size-picker';
  select.parentNode.insertBefore(holder,select);holder.appendChild(select);select.classList.add('ut-size-native');
  const trigger=document.createElement('button');trigger.type='button';trigger.className='ut-size-trigger';trigger.setAttribute('aria-haspopup','listbox');trigger.setAttribute('aria-expanded','false');
  const panel=document.createElement('div');panel.className='ut-size-options';panel.hidden=true;panel.setAttribute('role','listbox');
  holder.appendChild(trigger);holder.appendChild(panel);
  function close(){panel.hidden=true;trigger.setAttribute('aria-expanded','false');}
  function refresh(){const option=select.options[select.selectedIndex]||select.options[0];trigger.innerHTML='';const caption=document.createElement('span');caption.textContent=option.textContent;trigger.appendChild(caption);trigger.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>');panel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.value===select.value)));}
  Array.from(select.options).forEach(opt=>{const item=document.createElement('button');item.type='button';item.className='ut-size-choice';item.dataset.value=opt.value;item.textContent=opt.textContent;item.setAttribute('role','option');item.addEventListener('click',()=>{select.value=opt.value;select.dispatchEvent(new Event('change',{bubbles:true}));refresh();close();trigger.focus();});panel.appendChild(item);});
  trigger.addEventListener('click',()=>{document.querySelectorAll('#widgetEditor .ut-size-options').forEach(p=>{if(p!==panel)p.hidden=true;});panel.hidden=!panel.hidden;trigger.setAttribute('aria-expanded',String(!panel.hidden));refresh();});
  trigger.addEventListener('keydown',e=>{if(e.key==='Escape'){close();trigger.focus();}});
  select.addEventListener('change',refresh);
  editor.addEventListener('close',close);
  new MutationObserver(()=>{if(editor.open)refresh();}).observe(editor,{attributes:true,attributeFilter:['open']});
  document.addEventListener('pointerdown',e=>{if(!holder.contains(e.target))close();},{passive:true});
  refresh();
 });
})();
