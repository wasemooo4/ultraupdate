
(()=>{
const el=id=>document.getElementById(id),dlg=el('utWaDialog');let pid=null;
const base=()=>'/api/projects/'+encodeURIComponent(pid)+'/whatsapp';
async function api(path='',method='GET',data){const headers={};if(data!==undefined)headers['Content-Type']='application/json';const opts={method,credentials:'same-origin',headers};if(data!==undefined)opts.body=JSON.stringify(data);const r=await fetch(base()+path,opts);if(!r.ok)throw Error((await r.text()).slice(0,180));return r.json()}
function status(msg){el('utWaStatus').textContent=msg}
async function refresh(){try{const r=await api('/status');status('حالة الربط: '+r.status);el('utWaQr').hidden=!r.qr;if(r.qr)el('utWaQr').src=r.qr}catch(e){status('تعذر قراءة الحالة: '+e.message)}}
const rows=el('utWaNumberRows');
function addNumberRow(value=''){
 if(rows.children.length>=100){status('الحد الأقصى 100 رقم مستلم');return;}
 const row=document.createElement('div');row.className='ut-wa-recipient-row';
 const input=document.createElement('input');input.type='tel';input.inputMode='tel';input.autocomplete='off';input.placeholder='+963912345678';input.value=String(value);input.setAttribute('aria-label','رقم المستلم '+(rows.children.length+1));
 const remove=document.createElement('button');remove.type='button';remove.textContent='حذف';remove.setAttribute('aria-label','حذف رقم المستلم');remove.addEventListener('click',()=>{row.remove();if(!rows.children.length)addNumberRow();});
 row.append(input,remove);rows.append(row);return input;
}
function loadNumberRows(numbers){rows.replaceChildren();(Array.isArray(numbers)&&numbers.length?numbers:['']).forEach(n=>addNumberRow(n));}
function recipientNumbers(){
 const inputs=[...rows.querySelectorAll('input')];const numbers=[];const seen=new Set();let invalid=false;
 for(const input of inputs){const raw=input.value.trim();input.removeAttribute('aria-invalid');if(!raw)continue;
 const normalized=raw.replace(/[\s()\-]/g,'').replace(/^\+/,'');
 if(!/^[1-9][0-9]{6,14}$/.test(normalized)||seen.has(normalized)){input.setAttribute('aria-invalid','true');invalid=true;continue;}
 seen.add(normalized);numbers.push(normalized);
 }
 if(invalid)throw Error('تحقق من تنسيق الأرقام وعدم تكرارها (مع رمز الدولة)');
 return numbers;
}
el('utWaAddNumber').onclick=()=>{const input=addNumberRow();if(input)input.focus();};
async function open(){const p=projects.find(x=>String(x.id)===String(activeProjectId));if(!p?.serverId||p.utAccess!=='owner'){showToast('إعداد WhatsApp متاح لمالك المشروع فقط');return;}pid=String(p.serverId);if(!dlg.open)dlg.showModal();try{const r=await api();el('utWaEnabled').checked=!!r.enabled;loadNumberRows(r.numbers)}catch(e){status(e.message)}await refresh()}
window.utWhatsAppOpenDialog=open;el('utWaClose').onclick=()=>dlg.close();
el('utWaConnect').onclick=async()=>{try{await api('/start','POST',{});await refresh()}catch(e){status(e.message)}};
el('utWaRefresh').onclick=refresh;
el('utWaLogout').onclick=async()=>{if(!await utConfirm('فصل حساب واتساب من هذا المشروع؟',{danger:true,confirmLabel:'فصل الحساب'}))return;try{await api('/logout','POST',{});await refresh()}catch(e){status(e.message)}};
el('utWaSave').onclick=async()=>{try{const nums=recipientNumbers();await api('','PUT',{enabled:el('utWaEnabled').checked,numbers:nums});loadNumberRows(nums);status('تم حفظ إعدادات المشروع على السيرفر')}catch(e){status('فشل الحفظ: '+e.message)}};
el('utWaTest').onclick=async()=>{try{const r=await api('/test','POST',{message:'رسالة اختبار واتساب'});status(r.ok?'تم قبول إرسال رسالة الاختبار':'تعذر إرسال الاختبار')}catch(e){status(e.message)}};
window.utAddWhatsAppWidget=async function(){
 const p=projects.find(x=>String(x.id)===String(activeProjectId));
 if(!p?.serverId||p.utAccess!=='owner'){showToast('إضافة WhatsApp متاحة لمالك المشروع فقط');return;}
 const item={id:'wa-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),type:'whatsapp',title:'WhatsApp',slot:0,virtualNumber:null,dataSource:'ultra'};
 preserveGridGeometry(item,null,p);
 try{await window.utPersistNewSystemWidget(p,item,()=>showToast('تم حفظ مؤشر WhatsApp على السيرفر'));}
 catch(e){console.error('WhatsApp widget save failed',e);showToast('فشل حفظ مؤشر WhatsApp على السيرفر: '+e.message);}
};
el('widgetGrid').addEventListener('click',event=>{const btn=event.target.closest('[data-whatsapp-open]');if(!btn)return;event.preventDefault();if(!sortMode)open();});

})();
