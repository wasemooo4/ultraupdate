// Isolated live presentation: no project writes, no API requests.
function utInputLiveUpdate(w){
 const numericInput=document.querySelector(`[data-numeric-value="${CSS.escape(w.id)}"]`);
 if(numericInput&&document.activeElement!==numericInput&&Number.isFinite(Number(w.value)))numericInput.value=Number(w.value).toFixed(Math.max(0,Math.min(6,Number(w.precision)||0)));
 if(w.type==='dropdown')utSyncMenuTrigger(w);
 const textInput=document.querySelector(`[data-text-input="${CSS.escape(w.id)}"]`);
 if(textInput&&document.activeElement!==textInput&&String(textInput.value)!==String(w.value??""))textInput.value=String(w.value??"").slice(0,Math.max(1,Math.min(512,Number(w.maxLength)||120)));

}
