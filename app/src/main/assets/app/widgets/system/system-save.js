function utSaveSystemWidget(ctx){
const {p,id,old,type,titleValue}=ctx;
 if(type==='system'){
  const key=Object.prototype.hasOwnProperty.call(utSystemNames,utSystemMetricSelected)?utSystemMetricSelected:'wifi';
  const existing=p.widgets.find(w=>w.id===id);
  const item={id:id||('sys-'+Date.now().toString(36)),type:'system',systemMetric:key,
    title:titleValue||utSystemNames[key],virtualNumber:null,slot:existing?.slot??0,
    dataSource:'ultra',utWidgetValueScale:document.getElementById('utWidgetValueScale').value,
    utWidgetTextScale:document.getElementById('utWidgetTextScale').value};
  if(!existing){const busy=new Set(p.widgets.map(w=>Number(w.slot)||0));while(busy.has(item.slot))item.slot++;}
  preserveGridGeometry(item,existing,p);
  if(existing){item.ultraHidden=existing.ultraHidden;item.ultraColor=existing.ultraColor;p.widgets=p.widgets.map(w=>w.id===id?item:w);}
  else p.widgets.push(item);
  save();widgetEditor.close();render();return;
 }

}
