async function sendNumericInputValue(w,value){
 try{
  const ok=await utWriteWidget(w,w.virtualNumber,value);
  if(!ok){const input=widgetGrid.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(input&&Number.isFinite(Number(w.value)))input.value=Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));return false;}
  if(w.dataSource!=='other'){w.value=value;save();}
  return true;
 }catch(err){showToast('تعذر إرسال القيمة؛ تحقق من الاتصال');return false;}
}
function commitNumericInput(w,raw){let value=Number(raw);if(!Number.isFinite(value)){showToast("أدخل قيمة رقمية صحيحة");const restore=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(restore)restore.value=Number.isFinite(Number(w.value))?Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0))):Number(w.initialValue||0).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));return false;}const min=Number.isFinite(Number(w.minValue))?Number(w.minValue):0,max=Number.isFinite(Number(w.maxValue))?Number(w.maxValue):100,precision=Math.max(0,Math.min(6,Number(w.precision)||0));value=Math.min(max,Math.max(min,value));value=Number(value.toFixed(precision));if(w.dataSource!=='other'){w.value=value;save();}const input=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);if(input)input.value=value.toFixed(precision);sendNumericInputValue(w,value);return true;}
widgetGrid.addEventListener("click",e=>{const btn=e.target.closest("[data-numeric-step]");if(!btn)return;const id=btn.dataset.numericId,w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===id);if(!w||w.type!=="numericInput")return;const current=Number.isFinite(Number(w.value))?Number(w.value):Number(w.initialValue)||0,step=Number(w.step)||1;commitNumericInput(w,current+Number(btn.dataset.numericStep)*step);});
widgetGrid.addEventListener("change",e=>{const input=e.target.closest("[data-numeric-value]");if(!input)return;const w=(projects.find(p=>p.id===activeProjectId)?.widgets||[]).find(x=>x.id===input.dataset.numericValue);if(!w||w.type!=="numericInput")return;if(input.dataset.utSentOnEnter==='1'){delete input.dataset.utSentOnEnter;return;}commitNumericInput(w,input.value);});
// Enter is handled once in the capture-phase keyboard-send handler below.
