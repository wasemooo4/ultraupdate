
(()=>{
 const select=document.getElementById('utAdvBoard'), trigger=document.getElementById('utBoardTrigger'),menu=document.getElementById('utBoardMenu'),dialog=document.getElementById('utAdvDialog'),current=document.getElementById('utBoardCurrent');
 if(!select||!trigger||!menu||!dialog)return;
 const options=[...menu.querySelectorAll('[data-board]')];
 const sync=()=>{const value=select.value==='esp32'?'esp32':'esp8266';current.textContent=value==='esp32'?'ESP32':'ESP8266';options.forEach(o=>o.setAttribute('aria-selected',String(o.dataset.board===value)));};
 const close=()=>{menu.hidden=true;trigger.setAttribute('aria-expanded','false');};
 const open=()=>{sync();menu.hidden=false;trigger.setAttribute('aria-expanded','true');};
 trigger.addEventListener('click',()=>menu.hidden?open():close());
 options.forEach(o=>o.addEventListener('click',()=>{select.value=o.dataset.board;sync();close();select.dispatchEvent(new Event('change',{bubbles:true}));trigger.focus();}));
 select.addEventListener('change',sync);
 dialog.addEventListener('close',close);
 new MutationObserver(()=>{if(dialog.open){sync();close();}}).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!e.target.closest('.ut-board-picker'))close();});
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){e.stopPropagation();close();trigger.focus();}else if(!menu.hidden&&['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();const ix=options.indexOf(document.activeElement);options[(ix+(e.key==='ArrowDown'?1:-1)+options.length)%options.length].focus();}});
 sync();
})();
