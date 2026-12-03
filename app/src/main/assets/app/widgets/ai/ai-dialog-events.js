
(()=>{
'use strict';
const codeStyle=document.createElement('style');
codeStyle.textContent='.ut-ai-code-block{direction:ltr;text-align:left;max-width:100%;margin:10px 0;border:1px solid rgba(127,127,127,.35);border-radius:10px;overflow:hidden}.ut-ai-code-header{display:flex;align-items:center;justify-content:space-between;padding:7px 10px;background:rgba(127,127,127,.12);font-size:12px;direction:ltr}.ut-ai-code-header button{cursor:pointer;border:1px solid rgba(127,127,127,.35);border-radius:6px;padding:4px 10px;background:transparent;color:inherit}.ut-ai-code-block pre{margin:0;padding:12px;overflow:auto;max-height:420px;white-space:pre;direction:ltr;text-align:left;user-select:text;-webkit-user-select:text}.ut-ai-code-block code{font-family:Consolas,Monaco,monospace;font-size:12px;line-height:1.55;user-select:text;-webkit-user-select:text}';
document.head.append(codeStyle);
const dlg=document.getElementById('utAIDialog'),msgs=document.getElementById('utAIMessages'),input=document.getElementById('utAIInput'),form=document.getElementById('utAIForm');
const submit=form.querySelector('button[type="submit"]');
let context=null, pendingAdvanced=null;
const advReview=document.getElementById('utAIAdvancedReview'),advBtn=document.getElementById('utAIAdvancedApply');
let editingMessage=null;
const append=(role,txt,opts={})=>{
 const wrap=document.createElement('div');wrap.className='ut-ai-message '+role;
 const el=document.createElement('div');el.className='ut-ai-msg';
 const message=String(txt||'');
 // Render fenced code as text-only DOM nodes (never interpret generated HTML).
 const fenced=/```([a-zA-Z0-9_+-]*)\n([\s\S]*?)```/g;
 let last=0,match;
 while((match=fenced.exec(message))!==null){
  if(match.index>last){const t=document.createElement('span');t.textContent=message.slice(last,match.index);el.append(t);}
  const codeWrap=document.createElement('div');codeWrap.className='ut-ai-code-block';
  const header=document.createElement('div');header.className='ut-ai-code-header';
  const language=document.createElement('span');language.textContent=(match[1]||'UTAL').toUpperCase();header.append(language);
  const copyCode=document.createElement('button');copyCode.type='button';copyCode.textContent='نسخ الكود';
  copyCode.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(matchCode);copyCode.textContent='تم النسخ';setTimeout(()=>copyCode.textContent='نسخ الكود',1200);}catch(_){copyCode.textContent='تعذر النسخ';}});
  const matchCode=match[2];header.append(copyCode);
  const pre=document.createElement('pre');const code=document.createElement('code');code.textContent=matchCode;pre.append(code);
  codeWrap.append(header,pre);el.append(codeWrap);last=fenced.lastIndex;
 }
 if(last<message.length){const t=document.createElement('span');t.textContent=message.slice(last);el.append(t);}
 wrap.append(el);
 const actions=document.createElement('div');actions.className='ut-ai-msg-actions';
 const copy=document.createElement('button');copy.type='button';copy.textContent='نسخ';copy.setAttribute('aria-label','نسخ الرسالة');
 copy.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(el.textContent);copy.textContent='تم النسخ';setTimeout(()=>copy.textContent='نسخ',1200);}catch(_){const sel=window.getSelection();const range=document.createRange();range.selectNodeContents(el);sel.removeAllRanges();sel.addRange(range);}});actions.append(copy);
 if(role==='user'){
  const edit=document.createElement('button');edit.type='button';edit.textContent='تعديل';edit.setAttribute('aria-label','تعديل الرسالة وإعادة إرسالها');
  edit.addEventListener('click',()=>{editingMessage=wrap;input.value=el.textContent;input.placeholder='عدّل رسالتك ثم أعد إرسالها (سيُحفظ التعديل كرسالة جديدة)';input.focus();input.setSelectionRange(input.value.length,input.value.length);});actions.append(edit);
 }
 wrap.append(actions);
 if(opts.approve){const approve=document.createElement('button');approve.type='button';approve.className='ut-ai-approve';approve.textContent=opts.approve==='relay'?'مراجعة واعتماد قاعدة الريليه':'اعتماد الأتمتة المتقدمة';approve.onclick=()=>opts.approve==='relay'?document.getElementById('utAIRelayForm').requestSubmit():advBtn.click();wrap.append(approve);}
 msgs.append(wrap);msgs.scrollTop=msgs.scrollHeight;return wrap;
};
input.addEventListener('input',()=>{input.style.height='45px';input.style.height=Math.min(input.scrollHeight,150)+'px';});
document.getElementById('utAIExpand').addEventListener('click',()=>{const expanded=dlg.classList.toggle('ut-ai-expanded');const b=document.getElementById('utAIExpand');b.setAttribute('aria-pressed',String(expanded));b.setAttribute('aria-label',expanded?'تصغير المحادثة':'تكبير المحادثة');b.title=expanded?'تصغير':'تكبير';});

function showAdvanced(d,id){
 const a=d?.advanced_automation;
 if(!a||!a.source||!id){advReview.hidden=true;pendingAdvanced=null;return;}
 advReview.hidden=false;
 document.getElementById('utAIAdvancedSource').textContent=a.source;
 document.getElementById('utAIAdvancedStatus').textContent=a.validated
  ?'اجتاز الكود فحص المترجم. بعد الاعتماد، قد يتحكم ESP بمخرج حقيقي فور استقبال القاعدة إذا تحقق الشرط.'
  :'فشل فحص المترجم: '+(a.diagnostics||[]).join('؛ ');
 document.getElementById('utAIAdvancedBoard').value=a.board==='esp8266'?'esp8266':'esp32';
 pendingAdvanced=a.validated?{id,widget:context.widget,project:context.project}:null;
 advBtn.disabled=!pendingAdvanced;
}
advBtn.addEventListener('click',async()=>{
 if(!pendingAdvanced||advBtn.disabled||!context)return;
 const p=pendingAdvanced;
 if(p.project!==context.project||p.widget!==context.widget)return;
 const confirmation='سيتم حفظ أتمتة متقدمة مفعّلة وإرسالها لجهاز ESP، وقد يتغير وضع الريليه الحقيقي فور تحقق الشرط. تأكد من أن الحمل آمن ومن صحة Vpin. هل تعتمد؟';
 if(!window.confirm(confirmation))return;
 advBtn.disabled=true;
 try{
  const r=await api('/ai/advanced-apply',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({widget:p.widget,draft_id:p.id,board:document.getElementById('utAIAdvancedBoard').value})});
  append('assistant','تم حفظ الأتمتة المتقدمة مفعّلة على السيرفر. حالة إقرار ESP: '+(r.device_sync?.ok===true?'أكد الجهاز الاستلام':r.device_sync?.ok===false?'رفض الجهاز الإعداد':'بانتظار إقرار الجهاز')+'. الحفظ وحده لا يؤكد تحرك الريليه.');
  pendingAdvanced=null;
 }catch(e){append('assistant','تعذر حفظ الأتمتة المتقدمة: '+e.message);advBtn.disabled=false;}
});
function showDraft(d,id){
 showAdvanced(d,id);
 // Always show generated UTAL source, including drafts rejected by the compiler.
 if(d?.advanced_automation?.source){
  const a=d.advanced_automation;
  append('assistant','مسودة كود الأتمتة ('+(a.validated?'اجتازت الفحص':'لم تجتز الفحص')+'):\n```utal\n'+a.source+'\n```');
 }
 if(d?.relay_automation){
  const plan=d.relay_automation;
  for(const [field,key] of [['utAISourcePin','source_vpin'],['utAITargetPin','target_vpin'],['utAILow','low_voltage'],['utAIHigh','high_voltage']]){
   const val=plan[key];document.getElementById(field).value=typeof val==='number'&&Number.isFinite(val)?String(val):'';
  }
  document.getElementById('utAIWhatsapp').checked=plan.whatsapp===true;
 }
 if(d?.advanced_automation?.validated&&pendingAdvanced){
  append('assistant','تم التحقق من كود الأتمتة المتقدمة. يمكنك اعتماده ومزامنته مع الجهاز.',{approve:true});
 }else if(d?.advanced_automation&&!d.advanced_automation.validated){
  append('assistant','لم يجتز كود الأتمتة فحص المترجم: '+(d.advanced_automation.diagnostics||[]).join('؛ '));
 }else if(d?.relay_automation){
  const a=d.relay_automation;
  if(Number.isInteger(a.source_vpin)&&Number.isInteger(a.target_vpin)&&Number.isFinite(a.low_voltage)&&Number.isFinite(a.high_voltage))append('assistant','يمكنك مراجعة قاعدة الريليه واعتمادها بعد التأكد من أرقام المخارج والحدود.',{approve:'relay'});
 }
}
async function api(path,options={}){
 const res=await fetch('/api/projects/'+encodeURIComponent(context.project)+path,{credentials:'include',cache:'no-store',...options});
 if(!res.ok){let reason='';try{reason=(await res.text()).slice(0,240);}catch{};throw Error(reason||('HTTP '+res.status));}
 return res.json();
}
window.utAIOpenDialog=async wid=>{
 const project=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!project?.serverId||project.utAccess!=='owner'){showToast('المحادثة متاحة لمالك المشروع فقط');return;}
 context={project:String(project.serverId),widget:String(wid)};
 msgs.replaceChildren();editingMessage=null;input.placeholder='اكتب رسالتك هنا...';
 if(!dlg.open)dlg.showModal();input.focus();
 submit.disabled=true;
 try{
  const [status,history]=await Promise.all([api('/ai/status'),api('/ai/history?widget='+encodeURIComponent(context.widget))]);
  msgs.replaceChildren();
  if(!history.messages?.length)append('assistant','مرحباً! كيف يمكنني مساعدتك؟');
  for(const m of history.messages||[]){append(m.role==='user'?'user':'assistant',m.content||'');if(m.draft)showDraft(m.draft,m.id);}
  if(!status.enabled)append('assistant','خدمة الذكاء الاصطناعي غير مفعلة على Ubuntu. تظل قواعد الأتمتة الموجودة تعمل بشكل مستقل.');
  
  submit.disabled=!status.enabled;
 }catch(err){msgs.replaceChildren();append('assistant','تعذر الاتصال بخدمة المساعد: '+err.message);submit.disabled=true;}
};
// Explicit human approval. The existing relay-automation route independently validates all values.
const relayForm=document.getElementById('utAIRelayForm'), relayBtn=document.getElementById('utAIApplyRelay');
relayForm.addEventListener('submit',async e=>{
 e.preventDefault();if(!context||relayBtn.disabled)return;
 const source=Number(document.getElementById('utAISourcePin').value),target=Number(document.getElementById('utAITargetPin').value);
 const low=Number(document.getElementById('utAILow').value),high=Number(document.getElementById('utAIHigh').value);
 const whatsapp=document.getElementById('utAIWhatsapp').checked;
 if(!Number.isInteger(source)||source<0||source>999||!Number.isInteger(target)||target<0||target>999||source===target||!Number.isFinite(low)||!Number.isFinite(high)||!(high>low)){
  append('assistant','بيانات الأتمتة غير صحيحة. يجب أن تختلف Vpins وأن يكون جهد التشغيل أكبر من جهد الفصل.');return;
 }
 const currentProject=projects.find(x=>String(x.serverId)===String(context.project));
 const allWidgets=[...(currentProject?.widgets||[]),...((currentProject?.tabs||[]).flatMap(t=>t.widgets||[]))];
 const targetWidget=allWidgets.find(w=>w?.type==='button'&&Number(w.virtualNumber)===target&&w.dataSource!=='other');
 if(!targetWidget){append('assistant','للسلامة: رقم Vpin الهدف لازم يكون مرتبطاً بمؤشر Button داخل هذا المشروع. تحقق من إعدادات مؤشر الريليه.');return;}
 const sourceWidget=allWidgets.find(w=>['value','gauge','donutGauge','donutGaugeAlt','waterRing','temperatureDial','flower'].includes(w?.type)&&Number(w.virtualNumber)===source&&w.dataSource!=='other');
 if(!sourceWidget){append('assistant','للسلامة: أضف أو تأكد من وجود مؤشر قراءة فولت البطارية في المشروع يحمل نفس Vpin المصدر.');return;}
 const title='أتمتة البطارية الذكية V'+source+' → V'+target;
 const summary=`هل تؤكد تشغيل قاعدة على السيرفر؟\nحساس البطارية: V${source}\nالريليه: V${target}\nفصل عند ≤ ${low}V وإعادة تشغيل عند ≥ ${high}V\nواتساب: ${whatsapp?'مفعل (إذا كانت الخدمة مهيأة)':'غير مفعل'}\nسيتم حفظ قاعدة مفعلة وقد تتحكم بالريليه بعد تحديث قيم الحساس. لا تعمل دون اتصال السيرفر بالجهاز.`;
 if(!window.confirm(summary))return;
 const payload={title,pin:'V'+source,target_project:context.project,target_pin:'V'+target,
 direction:'high',trigger:high,reset:low,enabled:true,restore:false,notify:whatsapp,telegram:false,whatsapp,
 include_value:true,on_message:'تم تشغيل الحمل بعد ارتفاع فولت البطارية',off_message:'تم فصل الحمل بسبب انخفاض فولت البطارية',
 execution:'server',mode:'legacy',delay_ms:0,command:'on',message:'أتمتة البطارية',queue_offline:false,terminal:false,
 terminal_pin:'V0',terminal_message:'',rearm_ms:0,include_date:true,include_time:true,conditions:[],condition_logic:'and',schedule_enabled:false,
 schedule_start:'08:00',schedule_end:'16:00',schedule_tz_offset:180};
 relayBtn.disabled=true;
 try{
  const res=await api('/relay-automation',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  append('assistant',`تم إنشاء قاعدة أتمتة مفعّلة في السيرفر (معرّف: ${res.rule?.id||'غير معروف'}). عند وصول قراءة جديدة من V${source} سيتم تقييم الفصل عند ${low}V والتشغيل عند ${high}V. هذه رسالة حفظ، وليست تأكيداً بأن الريليه تحرك بالفعل. يمكنك تعطيل القاعدة أو تعديلها من مؤشر أتمتة الريليهات.`);
 }catch(err){append('assistant','فشل حفظ القاعدة؛ لم تنشأ أتمتة جديدة: '+err.message);}
 finally{relayBtn.disabled=false;}
});
document.getElementById('utAIClose').onclick=()=>dlg.close();
form.addEventListener('submit',async e=>{
 e.preventDefault();if(!context||submit.disabled)return;
 const value=input.value.trim();if(!value)return;
 const snapshot={...context};submit.disabled=true;append('user',value);input.value='';input.style.height='45px';if(editingMessage){editingMessage=null;input.placeholder='اكتب رسالتك هنا...';}
 try{
  const result=await api('/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({widget:snapshot.widget,message:value})});
  if(context.project!==snapshot.project||context.widget!==snapshot.widget)return;
  append('assistant',result.reply||'تم تحليل التعليمات.');showDraft(result.draft,result.draft_id);
  
 }catch(err){append('assistant','لم يُرسل الطلب أو يُنفّذ أي أمر: '+err.message);}
 finally{submit.disabled=false;}
});
document.getElementById('widgetGrid')?.addEventListener('click',e=>{const b=e.target.closest('[data-ut-ai-open]');if(!b||sortMode)return;e.preventDefault();window.utAIOpenDialog(b.dataset.utAiOpen);});
})();
