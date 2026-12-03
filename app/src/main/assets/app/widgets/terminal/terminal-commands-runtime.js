async function sendTerminalCommand(w,raw){
 const command=String(raw??"");
 if(!command.trim())return false;
 const ok=await utWriteWidget(w,w.virtualNumber,command);
 if(ok){appendTerminalLine(w,command,"sent");return true;}
 appendTerminalLine(w,"تعذر إرسال الأمر إلى الخادم الخارجي؛ لم يُؤكَّد الإرسال","received");
 return false;
}
widgetGrid.addEventListener('click',async e=>{
 const button=e.target.closest('[data-terminal-clear]');if(!button||sortMode)return;
 const id=button.dataset.terminalClear;
 const p=projects.find(x=>x.id===activeProjectId),w=(p?.widgets||[]).find(x=>x.id===id);
 if(!w || w.type!=='terminal')return;
 if(permissionOf(activeProjectId)==='view'){showToast('المشروع للمشاهدة فقط');return;}
 if(w.dataSource==='other'){showToast('مسح سجل السيرفر الخارجي غير مدعوم؛ اختر مصدر ULTRA TECH للمسح المتزامن');return;}
 if(!Number.isInteger(Number(w.virtualNumber))||w.virtualNumber===null){showToast('حدد Virtual Pin للـ Terminal');return;}
 button.disabled=true;
 try{
  const response=await fetch('/api/projects/'+encodeURIComponent(p.serverId||p.id)+'/terminal/clear',{
   method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({pin:'V'+w.virtualNumber})});
  if(!response.ok)throw Error('HTTP '+response.status);
  utTerminalScreensByPin.set(utTerminalScreenKey(p.serverId||p.id,'V'+w.virtualNumber),'');
  w.terminalText='';w.terminalLines=[];refreshTerminalScreen(w);
 }catch(error){showToast('تعذر مسح شاشة Terminal');}
 finally{button.disabled=false;}
});
widgetGrid.addEventListener("click",e=>{const send=e.target.closest("[data-terminal-send]");if(send){const id=send.dataset.terminalSend,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);const input=widgetGrid.querySelector(`[data-terminal-input="${CSS.escape(id)}"]`);if(w&&input){const value=input.value;if(value.trim()){input.value="";sendTerminalCommand(w,value).then(ok=>{if(!ok&&input.isConnected&&!input.value)input.value=value;});}}return;}});
// Handle Android IME Send, hardware Enter and desktop Enter before delegated listeners.
// Never let the browser treat Send as Next/implicit form submission.
widgetGrid.addEventListener('keydown',e=>{
 if(e.key!=='Enter' && e.key!=='NumpadEnter')return;
 const input=e.target.closest('[data-numeric-value],[data-text-input],[data-terminal-input]');
 if(!input||e.isComposing||e.keyCode===229)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(e.repeat)return;
 const p=projects.find(p=>String(p.id)===String(activeProjectId));
 if(!p)return;
 const id=input.dataset.numericValue||input.dataset.textInput||input.dataset.terminalInput;
 const w=(p.widgets||[]).find(x=>String(x.id)===String(id));
 if(!w)return;
 if(input.hasAttribute('data-numeric-value')&&w.type==='numericInput'){
  // Blur can dispatch 'change' synchronously: suppress it and commit exactly once.
  input.dataset.utSentOnEnter='1';
  const value=input.value;
  input.blur();
  commitNumericInput(w,value);
  queueMicrotask(()=>{delete input.dataset.utSentOnEnter;});
 }else if(input.hasAttribute('data-text-input')&&w.type==='textInput'){
  const value=String(input.value||'').slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));
  input.dataset.utSentOnEnter='1';
  input.blur();
  if(w.dataSource!=='other'){w.value=value;save();}
  sendTextInputValue(w,value);
  queueMicrotask(()=>{delete input.dataset.utSentOnEnter;});
 }else if(input.hasAttribute('data-terminal-input')&&w.type==='terminal'){
  const value=input.value;
  input.value='';
  input.blur();
  sendTerminalCommand(w,value).then(ok=>{if(!ok&&input.isConnected&&!input.value)input.value=value;});
 }
},true);
// Arrangement mode is read-only: controls are disabled while cards remain selectable via long-press.
widgetGrid.addEventListener("click",e=>{if(!sortMode)return;const target=e.target.closest(".control-toggle,[data-numeric-step],[data-flower-toggle],[data-flower-petal],[data-terminal-send],.terminal-send");if(!target)return;e.preventDefault();e.stopImmediatePropagation();},true);
// تعامل مع زر Button في مرحلة الالتقاط لمنع أي سلوك افتراضي للمتصفح
// أو مستمع أعلى الشجرة من تحويل الضغط إلى تنقل/إعادة تحميل للصفحة.
widgetGrid.addEventListener("submit",e=>{e.preventDefault();e.stopPropagation();},true);
const utGpioPendingWidgets=new WeakSet();
widgetGrid.addEventListener("click",async e=>{
 const btn=e.target.closest("[data-control-id]");if(!btn)return;
 e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
 if(sortMode)return;
 const id=btn.dataset.controlId,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);
 if(!w||w.type!=="button"||w.buttonMode==="push")return;
 if(w.controlTarget==='gpio'&&utGpioPendingWidgets.has(w))return;
 if(w.controlTarget==='gpio')utGpioPendingWidgets.add(w);
 const on=!w.buttonState;if(w.dataSource!=='other'){w.buttonState=on;save();updateCard(w);}
 if((w.dataSource==='other'||w.controlTarget==='gpio')&&btn.dataset.utSending==='1')return;
 if(w.dataSource==='other'||w.controlTarget==='gpio'){btn.dataset.utSending='1';btn.disabled=true;}
 try{const sent=await utWriteWidget(w,w.virtualNumber,on?"1":"0");
  if(!sent&&w.dataSource!=='other'){w.buttonState=!on;updateCard(w);}
 }catch(err){if(w.dataSource!=='other'){w.buttonState=!on;updateCard(w);}showToast("تعذر إرسال الأمر؛ تحقق من الاتصال");}
 finally{utGpioPendingWidgets.delete(w);if(w.dataSource==='other'||w.controlTarget==='gpio'){delete btn.dataset.utSending;btn.disabled=false;}}
},{capture:true});
widgetGrid.addEventListener("pointerdown",e=>{const btn=e.target.closest("[data-control-id]");if(!btn||e.button!==0||sortMode)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===btn.dataset.controlId);if(!w||w.buttonMode!=="push"||activePushId)return;e.preventDefault();e.stopPropagation();activePushId=w.id;activePushButton=btn;const stateText=btn.querySelector(".ut-button-state");if(stateText)stateText.textContent=w.onLabel||"ON";btn.style.background=w.onColor||"#25c28a";btn.style.fontSize=Math.max(10,Math.min(48,Number(w.onFontSize)||35))+"px";btn.setAttribute("aria-pressed","true");utWriteWidget(w,w.virtualNumber,"1");});
function finishPush(){if(!activePushId)return;const id=activePushId,btn=activePushButton;activePushId=null;activePushButton=null;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(btn&&w){const stateText=btn.querySelector(".ut-button-state");if(stateText)stateText.textContent=w.offLabel||"OFF";btn.style.background=w.offColor||"#596579";btn.style.fontSize=Math.max(10,Math.min(48,Number(w.offFontSize)||35))+"px";btn.setAttribute("aria-pressed","false");}if(!w)return;utWriteWidget(w,w.virtualNumber,"0");}
widgetGrid.addEventListener("pointerup",finishPush);widgetGrid.addEventListener("pointercancel",finishPush);window.addEventListener("pointerup",finishPush);window.addEventListener("blur",finishPush);
