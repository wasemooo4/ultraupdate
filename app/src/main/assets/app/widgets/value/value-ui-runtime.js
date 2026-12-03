function utValueImageUrl(raw){
 const value=String(raw||'').trim();
 if(!value||value.length>2048)return '';
 try{const u=new URL(value);return (u.protocol==='https:'||(u.protocol==='http:'&&location.protocol!=='https:'))&&u.hostname?u.href:'';}catch(_){return '';}
}
function ultraBaseGridWidgetMarkup(w){
 const id=esc(w.id),title=esc(w.title),slot=Number(w.slot)||0,x=Math.max(0,Math.min(11,Number(w.gridX)||0)),y=Math.max(0,Number(w.gridY)||0),gw=Math.max(1,Math.min(12-x,Number(w.gridW)||4)),gh=Math.max(1,Math.min(40,Number(w.gridH)||4)),position=`grid-column:${x+1}/span ${gw};grid-row:${y+1}/span ${gh};`,size=`${gw}×${gh}`;
 const common=`data-widget-id="${id}" data-slot="${slot}" data-grid-size="${size}" style="${position}"`;
 const gaugeCommon=`data-widget-id="${id}" data-slot="${slot}" data-grid-size="${size}"`;
 const handles=`<button class="drag-handle" type="button" aria-label="اسحب لتحريك ${title}" title="اسحب لتحريك المؤشر">✥</button><button class="grid-resize-left" type="button" aria-label="تغيير الحافة اليسرى" title="اسحب الحافة اليسرى"></button><button class="grid-resize-right" type="button" aria-label="تغيير الحافة اليمنى" title="اسحب الحافة اليمنى"></button><button class="grid-resize-top" type="button" aria-label="تغيير الحافة العلوية" title="اسحب الحافة العلوية"></button><button class="grid-resize-bottom" type="button" aria-label="تغيير الحافة السفلية" title="اسحب الحافة السفلية"></button><button class="grid-resize-handle" type="button" aria-label="تغيير العرض والارتفاع" title="اسحب لتغيير العرض والارتفاع">⤡</button>`;
 const actions=`<div class="actions"><button class="iconbtn edit-widget-btn" type="button" title="تعديل" aria-label="تعديل المؤشر" data-edit-widget="${id}">✎</button><button class="iconbtn duplicate-widget-btn" type="button" title="تكرار" aria-label="تكرار المؤشر" onclick="duplicateWidget('${id}')">⧉</button><button class="iconbtn delete-widget-btn" type="button" title="حذف" aria-label="حذف المؤشر" onclick="deleteWidget('${id}')">×</button></div>`;
  if(w.type==="folder") return window.UTWidgetRenderers["folder"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="gpioDefinition") return window.UTWidgetRenderers["gpioDefinition"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="inputAutomation") return window.UTWidgetRenderers["inputAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="aiAutomation") return window.UTWidgetRenderers["aiAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="advancedAutomation") return window.UTWidgetRenderers["advancedAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="relayAutomation") return window.UTWidgetRenderers["relayAutomation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="automation") return window.UTWidgetRenderers["automation"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="system") return window.UTWidgetRenderers["system"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
  if(w.type==="ota") return window.UTWidgetRenderers["ota"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="whatsapp") return window.UTWidgetRenderers["whatsapp"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="telegram") return window.UTWidgetRenderers["telegram"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="button") return window.UTWidgetRenderers["button"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="numericInput") return window.UTWidgetRenderers["numericInput"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==='dropdown') return window.UTWidgetRenderers["dropdown"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="textInput") return window.UTWidgetRenderers["textInput"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(["gauge","donutGauge","donutGaugeAlt","waterRing","temperatureDial"].includes(w.type)) return window.UTWidgetRenderers["gauge"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="flower") return window.UTWidgetRenderers["flower"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 if(w.type==="terminal") return window.UTWidgetRenderers["terminal"](w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
 return window.UTWidgetRenderers.value(w,{id,title,slot,x,y,gw,gh,position,size,common,gaugeCommon,handles,actions});
}
// Device-controlled visibility hides the visual while preserving the DOM slot,
// widget configuration and grid geometry. Arrange mode still shows the widget.
function gridWidgetMarkup(w){
 let html=ultraBaseGridWidgetMarkup(w);

 if(w.folderId&&w.type!=="folder")html=html.replace(/<article\b/,'<article data-ut-folder-member="'+esc(w.folderId)+'"');
 const color=/^#[0-9a-fA-F]{6}$/.test(w.ultraColor||'')?w.ultraColor:null;
 if(w.ultraHidden===true||color){
  const newClasses='class="card widget-card'+(w.ultraHidden===true?' ultra-hidden-widget':'')+(color?' ultra-color-custom':'');
  html=html.replace('class="card widget-card',newClasses);
  if(color)html=html.replace(/<article([^>]*?)>/, (whole,attrs)=>'<article'+(attrs.includes('style="')?attrs.replace('style="','style="--ultra-widget-color:'+color+';'):attrs+' style="--ultra-widget-color:'+color+';"')+'>');
 }
 return html;
}
function renderGridLayout(p,ws){
 ensureGridGeometry(p,ws);save();const ordered=[...ws].sort((a,b)=>(Number(a.gridY)||0)-(Number(b.gridY)||0)||(Number(a.gridX)||0)-(Number(b.gridX)||0));widgetGrid.innerHTML=ordered.map(gridWidgetMarkup).join("");utPaintSystemWidgets(p);if(utFolderOpenId&&!sortMode&&String(activeProjectId)===utFolderOpenProject)requestAnimationFrame(()=>utOpenFolder(utFolderOpenId,true));
 widgetGrid.querySelectorAll(".widget-card").forEach(card=>{
  const base=Number.parseFloat(card.style.getPropertyValue("--grid-scale"))||1;
  card.dataset.baseGridScale=String(base);
  card.style.setProperty("--grid-scale",String(base));
 });
}

let projectStatusTimer=null,projectStatusPollingBusy=false;
