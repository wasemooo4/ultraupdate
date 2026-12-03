// Isolated live presentation: no project writes, no API requests.
function utButtonLiveUpdate(w){
 const control=document.querySelector(`[data-control-id="${CSS.escape(w.id)}"]`);
 if(control&&w.type==="button"&&!(w.buttonMode==="push"&&activePushId===w.id)){
  const on=!!w.buttonState;const stateText=control.querySelector(".ut-button-state");if(stateText)stateText.textContent=on?(w.onLabel||"ON"):(w.offLabel||"OFF");
  control.style.background=on?(w.onColor||"#25c28a"):(w.offColor||"#596579");
   control.style.setProperty("--ut-fixed-button-font",Math.max(10,Math.min(48,Number(w.buttonFontSize??w.onFontSize??w.offFontSize??35)||35))+"px");
  control.setAttribute("aria-pressed",String(on));
 }

}
