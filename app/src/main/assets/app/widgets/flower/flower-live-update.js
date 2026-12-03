// Isolated live presentation: no project writes, no API requests.
function utFlowerLiveUpdate(w){
 if(w.type==="flower"){const card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);if(card){card.querySelectorAll("[data-flower-petal]").forEach(btn=>{const m=w.metrics?.[Number(btn.dataset.flowerIndex)];if(m){const strong=btn.querySelector("strong"),small=btn.querySelector("small");if(strong)strong.textContent=String(m.value??"—")+(m.unit?" "+m.unit:"");if(small)small.textContent=m.label||"قيمة";}});}}

}
