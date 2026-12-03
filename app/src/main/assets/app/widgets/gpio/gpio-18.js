
/* Promise-based, non-blocking alternative to browser native dialogs. */
(function(){
 const q=id=>document.getElementById(id),dlg=q('utUnifiedDialog');
 const title=q('utUnifiedTitle'),message=q('utUnifiedMessage'),input=q('utUnifiedInput'),choices=q('utUnifiedChoices'),actions=q('utUnifiedActions'),yes=q('utUnifiedAccept'),no=q('utUnifiedCancel');
 let pending=null;const queue=[];
 function settle(value){if(!pending)return;const finish=pending;pending=null;try{dlg.close();}catch(e){}finish(value);setTimeout(openNext,0);}
 function openNext(){if(pending||!queue.length)return;const item=queue.shift();pending=item.resolve;
  title.textContent=item.opts.title||(item.type==='prompt'?'نسخ المعلومات':item.type==='choice'?'اختر القيمة':'تأكيد العملية');
  message.textContent=String(item.opts.message||'');message.hidden=!item.opts.message;
  input.hidden=item.type!=='prompt';input.value=String(item.opts.value??'');input.readOnly=!!item.opts.readOnly;
  choices.hidden=item.type!=='choice';choices.replaceChildren();actions.hidden=item.type==='choice';
  yes.textContent=item.opts.confirmLabel||(item.type==='prompt'?'نسخ':'موافق');yes.classList.toggle('ut-danger',!!item.opts.danger);no.textContent=item.opts.cancelLabel||'إلغاء';no.hidden=!!item.opts.noCancel;
  if(item.type==='choice'){for(const option of item.opts.options||[]){const b=document.createElement('button');b.type='button';b.textContent=option.text;b.setAttribute('aria-selected',String(option.value===item.opts.value));b.onclick=()=>settle(option.value);choices.appendChild(b);}}
  if(!dlg.open)dlg.showModal();if(item.type==='prompt'){input.focus();input.select();}
 }
 function request(type,opts){return new Promise(resolve=>{queue.push({type,opts:opts||{},resolve});openNext();});}
 no.onclick=()=>settle(false);yes.onclick=()=>settle(input.hidden?true:input.value);
 dlg.addEventListener('cancel',event=>{event.preventDefault();settle(false);});
 window.utConfirm=(message,opts={})=>request('confirm',{message,...opts});
 window.utPrompt=(message,value='',opts={})=>request('prompt',{message,value,...opts});
 window.utChoose=(options,value,opts={})=>request('choice',{options,value,...opts});
})();
