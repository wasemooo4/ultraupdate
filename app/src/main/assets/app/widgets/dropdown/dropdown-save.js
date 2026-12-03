function utSaveDropdownWidget(ctx){
const {p,id,old,type,titleValue,token,virtualNumber,sourceSettings,targetSlot,gpioControl,gpioNumber}=ctx;
 if(type==='dropdown'){
  const names=utReadMenuEditor();
  if(!names.length||names.some(n=>!n)){showToast('أضف خيارًا واحدًا على الأقل، وأدخل اسمًا لكل خيار');return;}
  if(virtualNumber===null){showToast('اختر Virtual Pin للقائمة المنسدلة');return;}
  const previousIndex=Number(old?.value);
  const previousName=Number.isInteger(previousIndex)&&previousIndex>=1?utMenuOptions(old)[previousIndex-1]:null;
  const selected=previousName?names.indexOf(previousName)+1:0;
  const item={id:id||('menu'+Date.now()),type:'dropdown',slot:targetSlot,title:titleValue||'قائمة منسدلة',token,virtualNumber,menuOptions:names,value:selected||null,updated:old?.updated??'جاهز للاختيار'};
  Object.assign(item,sourceSettings);preserveGridGeometry(item,old,p);
  if(old?.utMultiValues)item.utMultiValues=JSON.parse(JSON.stringify(old.utMultiValues));
  if(old){item.ultraHidden=old.ultraHidden;item.ultraColor=old.ultraColor;p.widgets=p.widgets.map(w=>w.id===id?item:w);clearTimeout(refreshTimers[id]);delete refreshTimers[id];}else p.widgets.push(item);
  save();widgetEditor.close();render();return;
 }

}
