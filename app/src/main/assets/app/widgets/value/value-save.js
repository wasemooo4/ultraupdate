function utSaveValueWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 const valueImageEnabled=document.getElementById('valueImageEnabled').checked;
 const valueImageRaw=document.getElementById('valueImageUrl').value.trim();
 const valueImageUrl=valueImageEnabled?utValueImageUrl(valueImageRaw):valueImageRaw;
 if(valueImageEnabled&&(!valueImageRaw||!valueImageUrl)){
  showToast('أدخل رابط صورة مباشر وصحيح عبر HTTPS');document.getElementById('valueImageUrl').focus();return;
 }
 const ledEnabled=document.getElementById("valueLedEnabled").checked;
 const ledPinRaw=document.getElementById("valueLedPin").value.trim();
 if(ledEnabled&&ledPinRaw!==""&&(!/^\d{1,3}$/.test(ledPinRaw)||Number(ledPinRaw)>999)){showToast("رقم Virtual Pin لمؤشر LED غير صالح؛ اختر رقماً من 0 إلى 999 أو بدون تحديد.");document.getElementById("valueLedPin").focus();return;}
 const interval=Math.max(2,Math.min(86400,Number(document.getElementById("interval").value)||5));
 const valueFontSize=Math.max(12,Math.min(48,Number(document.getElementById("valueFontSize").value)||35));const item={id:id||("w"+Date.now()),type:"value",slot:targetSlot,title:titleValue,token,virtualNumber,unit:document.getElementById("unit").value.trim(),precision:Math.max(0,Math.min(10,Number(document.getElementById("precision").value)||0)),valueFontSize,interval,value:old?.value??"—",connected:old?.connected??null,valueImageEnabled,valueImageUrl,valueImageFit:document.getElementById('valueImageFit').value,valueImagePosition:document.getElementById('valueImagePosition').value,valueTextPosition:document.getElementById('valueTextPosition').value,ledIndicatorEnabled:ledEnabled,ledVirtualNumber:ledEnabled&&ledPinRaw!==""?Number(ledPinRaw):null,ledState:ledEnabled&&old?.ledIndicatorEnabled&&Number(old?.ledVirtualNumber)===Number(ledPinRaw)?(old?.ledState??null):null,updated:old?.updated??"بانتظار القراءة"};
 Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;}if(old){p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id]}else p.widgets.push(item);
 save();widgetEditor.close();render();

}
