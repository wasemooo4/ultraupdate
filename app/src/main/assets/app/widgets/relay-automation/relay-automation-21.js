
(()=>{
 const $=id=>document.getElementById(id),open=$('utAdvOpen'),dialog=$('utAdvDialog'),select=$('utAdvSelect');
 const confirmOverlay=$('utAdvConfirm'),confirmCard=confirmOverlay.querySelector('.ut-confirm-card'),confirmOk=$('utAdvConfirmOk'),confirmCancel=$('utAdvConfirmCancel');
 let confirmResolve=null,confirmReturnFocus=null;
 const closeUtConfirm=accepted=>{if(!confirmResolve)return;const resolve=confirmResolve;confirmResolve=null;confirmOverlay.hidden=true;confirmOk.disabled=false;confirmCancel.disabled=false;resolve(accepted);if(confirmReturnFocus?.isConnected)confirmReturnFocus.focus({preventScroll:true});};
 const utConfirm=(message,{title='تأكيد العملية',ok='تأكيد',danger=false}={})=>new Promise(resolve=>{
   if(confirmResolve){resolve(false);return;}
   confirmReturnFocus=document.activeElement;confirmResolve=resolve;
   $('utAdvConfirmTitle').textContent=title;$('utAdvConfirmMessage').textContent=message;
   confirmOk.textContent=ok;confirmOk.classList.toggle('ut-confirm-danger',danger);
   confirmOverlay.hidden=false;confirmCard.focus({preventScroll:true});
 });
 confirmOk.addEventListener('click',()=>closeUtConfirm(true));
 confirmCancel.addEventListener('click',()=>closeUtConfirm(false));
 confirmOverlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeUtConfirm(false);}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===confirmCancel?confirmOk:confirmCancel).focus();}});
 dialog.addEventListener('cancel',e=>{if(confirmResolve){e.preventDefault();closeUtConfirm(false);}});
 dialog.addEventListener('close',()=>{if(confirmResolve)closeUtConfirm(false);});
 const title=$('utAdvTitle'),code=$('utAdvCode'),enabled=$('utAdvEnabled'),status=$('utAdvStatus'),toggle=$('utAdvToggle'),activationHint=$('utAdvActivationHint');
 // Lightweight in-page code editor; no external library or network dependency.
 const syntaxView=$('utAdvHighlighted'),gutter=$('utAdvGutter'),diagnostics=$('utAdvDiagnostics'),completion=$('utAdvComplete');
 const expandButton=$('utAdvExpand');
 const fullscreenTestButton=$('utAdvFullscreenTest');
 const fullscreenSaveButton=$('utAdvFullscreenSave');
 const testResultsArea=dialog.querySelector('.ut-feedback-area');
 const fontInput=$('utAdvFontSize');
 const fontKey='ut_adv_editor_font_size';
 const applyFontSize=value=>{const n=Number(value);if(!Number.isFinite(n)||!Number.isInteger(n)||n<1||n>120)return false;dialog.style.setProperty('--ut-code-font-size',n+'px');dialog.style.setProperty('--ut-code-line-height',(n*1.65)+'px');return true;};
 try{const savedFont=localStorage.getItem(fontKey);if(savedFont&&applyFontSize(savedFont))fontInput.value=savedFont;else applyFontSize(fontInput.value);}catch(_){applyFontSize(fontInput.value);}
 const adjustFontSize=delta=>{const current=Number(fontInput.value);const base=Number.isFinite(current)?current:16;const next=Math.max(1,Math.min(120,Math.round(base)+delta));fontInput.value=String(next);applyFontSize(next);try{localStorage.setItem(fontKey,String(next));}catch(_){}highlightEditor();};
 $('utAdvFontPlus').addEventListener('click',()=>adjustFontSize(1));
 $('utAdvFontMinus').addEventListener('click',()=>adjustFontSize(-1));
 fontInput.addEventListener('input',()=>{if(applyFontSize(fontInput.value))highlightEditor();});
 fontInput.addEventListener('change',()=>{if(!applyFontSize(fontInput.value)){fontInput.value='16';applyFontSize(16);}try{localStorage.setItem(fontKey,fontInput.value);}catch(_){}highlightEditor();});
 const setTestVisible=on=>{const shown=Boolean(on)&&dialog.classList.contains('ut-editor-expanded');dialog.classList.toggle('ut-fullscreen-test-visible',shown);fullscreenTestButton.setAttribute('aria-expanded',String(shown));fullscreenTestButton.textContent=shown?'إخفاء النتائج':'اختبار';};
 const setExpanded=on=>{dialog.classList.toggle('ut-editor-expanded',on);expandButton.setAttribute('aria-pressed',String(on));expandButton.textContent=on?'⤡ تصغير المحرر':'⛶ ملء الشاشة';fullscreenTestButton.hidden=!on;fullscreenSaveButton.hidden=!on;if(!on)setTestVisible(false);requestAnimationFrame(()=>{highlightEditor();code.focus({preventScroll:true});});};
 expandButton.addEventListener('click',()=>setExpanded(!dialog.classList.contains('ut-editor-expanded')));
 fullscreenSaveButton.addEventListener('click',()=>{$('utAdvSave').click();});
 dialog.addEventListener('close',()=>{if(dialog.classList.contains('ut-editor-expanded'))setExpanded(false);});
 dialog.addEventListener('cancel',e=>{if(dialog.classList.contains('ut-editor-expanded')){e.preventDefault();setExpanded(false);}});
 $('utAdvCopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(code.value);status.textContent='تم نسخ كود الأتمتة.';}catch(_){code.focus();code.select();const ok=document.execCommand('copy');status.textContent=ok?'تم نسخ كود الأتمتة.':'تعذر النسخ التلقائي؛ حدّد النص وانسخه يدوياً.';}});
 $('utAdvPaste').addEventListener('click',async()=>{try{const value=await navigator.clipboard.readText();const a=code.selectionStart,b=code.selectionEnd;if(code.value.length-(b-a)+value.length>code.maxLength){status.textContent='النص يتجاوز الحد المسموح للمحرر.';return;}insertText(a,b,value);code.focus({preventScroll:true});status.textContent='تم اللصق داخل المحرر.';}catch(_){status.textContent='المتصفح منع قراءة الحافظة؛ اضغط مطولاً داخل المحرر واختر لصق، أو استخدم Ctrl+V.';code.focus({preventScroll:true});}});
 const keywordHints=['ULTRA_WRITE','OUT_PIN','READ','OUT','TERM','VIRTUAL_WRITE','WRITE_PIN','PIN','INT','FLOAT','BOOL','STRING','VOID','CALL','IF','ELSE','WHILE','FOR','BREAK','CONTINUE','RETURN','AND','OR','OUTPUT','READ_PIN','READ_OUTPUT','WAIT','TERMINAL','TELEGRAM','WHATSAPP','NOTIFY','DATE','TIME','VALUE','NL','ON','OFF','TRUE','FALSE','INPUT','INPUT_PULLUP','OUTPUT_PIN','ACTIVE_LOW','ACTIVE_HIGH','LAST_STATE','DEFAULT_OFF','RUNTIME','DISPLAY','TIMER','EVERY','CANCEL_IF','START_TIMER','STOP_TIMER','GET_TIMER','GET_RUNTIME','RESET_RUNTIME','DURATION','RUNTIME_STOPPED','TIMER_RUNNING','TIMER_STOPPED','RESTART_TIMER','RESET_TIMER','COUNT_UP','VOLATILE','HH_MM_SS','HOURS','MINUTES','SECONDS','PERSISTENT','RESET_ON_BOOT'];
 let bracePairs=new Set(),editorErrors=new Set(),compilerDiagnostics=[],completionPrefix='';
 const escapeHTML=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
 const tokenType=t=>{if(/^\s+$/.test(t))return '';if(/^\/\//.test(t))return 'comment';if(/^"/.test(t))return 'str';if(/^\d/.test(t))return 'num';if(/^V\d+$/.test(t))return 'pin';if(/^(TRUE|FALSE|ON|OFF|ACTIVE_LOW|ACTIVE_HIGH|LAST_STATE|DEFAULT_OFF|PERSISTENT|RESET_ON_BOOT|COUNT_UP|VOLATILE|HH_MM_SS|HOURS|MINUTES|SECONDS)$/.test(t))return 'boolean';if(/^(IF|ELSE|WHILE|FOR|BREAK|CONTINUE)$/.test(t))return 'key';if(/^(PIN|INT|FLOAT|BOOL|STRING|VAR|INPUT|INPUT_PULLUP|OUTPUT_PIN|OUT_PIN|RUNTIME|DISPLAY)$/.test(t))return 'type';if(/^(VOID|CALL|RETURN)$/.test(t))return 'fn';if(/^(AND|OR|NOT)$/.test(t))return 'logic';if(/^(OUTPUT|OUT|READ_PIN|READ|READ_OUTPUT|ULTRA_WRITE|VIRTUAL_WRITE|WRITE_PIN|WAIT|TERMINAL|TERM|TELEGRAM|WHATSAPP|NOTIFY|INC|SET|VALUE|DATE|TIME|NL|TIMER|EVERY|CANCEL_IF|START_TIMER|STOP_TIMER|GET_TIMER|GET_RUNTIME|RESET_RUNTIME|DURATION|RUNTIME_STOPPED|TIMER_RUNNING|TIMER_STOPPED|RESET_TIMER|RESTART_TIMER)$/.test(t))return 'action';return '';};
 function lintEditor(source){
  editorErrors=new Set();bracePairs=new Set();const st=[],pairs={')':'(',']':'[','}':'{'},openers='([{';let line=0,quote=false,comment=false,escaped=false;
  const matching=new Map();
  for(let i=0;i<source.length;i++){const c=source[i],next=source[i+1];if(c==='\n'){line++;comment=false;continue;}if(comment)continue;if(quote){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quote=false;continue;}if(c==='/'&&next==='/'){comment=true;i++;continue;}if(c==='"'){quote=true;continue;}if(openers.includes(c))st.push({c,i,line});else if(pairs[c]){const last=st.at(-1);if(last&&last.c===pairs[c]){st.pop();matching.set(i,last.i);matching.set(last.i,i);}else editorErrors.add(line);}}
  st.forEach(v=>editorErrors.add(v.line));if(quote)editorErrors.add(line);
  const cursor=code.selectionStart;for(const p of [cursor-1,cursor])if(matching.has(p)){bracePairs.add(p);bracePairs.add(matching.get(p));}
  diagnostics.textContent=compilerDiagnostics.length?'':(editorErrors.size?'⚠ أقواس غير متطابقة أو نص غير مغلق في السطر: '+[...editorErrors].map(x=>x+1).join('، '):'');
 }
 function highlightEditor(){
  const source=code.value;lintEditor(source);for(const d of compilerDiagnostics){if(d.severity==='error'&&Number.isInteger(d.line))editorErrors.add(Math.max(0,d.line-1));}let html='',from=0,line=0;
  // Tokenize once; HTML text is always escaped (including user code).
  const tokens=/\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b(?:[A-Za-z_][A-Za-z_0-9]*|\d+(?:\.\d+)?)\b|[\s\S]/g;
  for(const m of source.matchAll(tokens)){const t=m[0],start=m.index;const type=tokenType(t);let label=escapeHTML(t);if(bracePairs.has(start))label='<span class="ut-code-bracket-match">'+label+'</span>';if(type)label='<span class="ut-code-token-'+type+'">'+label+'</span>';html+=label;}
  syntaxView.innerHTML=html+'\n';
  const lines=source.split('\n');const scrollTop=code.scrollTop;gutter.innerHTML=lines.map((_,i)=>'<span'+(editorErrors.has(i)?' class="err"':'')+'>'+(i+1)+'</span>').join('\n');syntaxView.scrollTop=scrollTop;syntaxView.scrollLeft=code.scrollLeft;gutter.scrollTop=scrollTop;
 }
 function insertText(start,end,text,selectionOffset=text.length){code.setRangeText(text,start,end,'end');code.selectionStart=code.selectionEnd=start+selectionOffset;code.dispatchEvent(new Event('input',{bubbles:true}));}
 function hideCompletion(){completion.style.display='none';completion.replaceChildren();}
 function autocomplete(){hideCompletion();if(code.disabled)return;const pos=code.selectionStart;const chunk=code.value.slice(0,pos).match(/(?:^|[^\w])([A-Za-z_]{2,})$/);if(!chunk)return;const pref=chunk[1];const items=keywordHints.filter(x=>x.startsWith(pref.toUpperCase())&&x!==pref.toUpperCase()).slice(0,5);if(!items.length)return;completionPrefix=pref;for(const item of items){const b=document.createElement('button');b.type='button';b.textContent=item;b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const at=code.selectionStart;insertText(at-pref.length,at,item);hideCompletion();code.focus();};completion.append(b);}completion.style.display='block';}
 code.addEventListener('input',()=>{compilerDiagnostics=[];highlightEditor();autocomplete();});
 code.addEventListener('scroll',()=>{syntaxView.scrollTop=code.scrollTop;syntaxView.scrollLeft=code.scrollLeft;gutter.scrollTop=code.scrollTop;});
 code.addEventListener('click',highlightEditor);code.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))highlightEditor();});
 code.addEventListener('blur',()=>setTimeout(hideCompletion,120));
 code.addEventListener('keydown',e=>{
  if(e.key==='Escape'){hideCompletion();return;}
  if(e.key==='Tab'&&completion.style.display==='block'&&completion.firstElementChild){e.preventDefault();completion.firstElementChild.click();return;}
  const a=code.selectionStart,b=code.selectionEnd;
  if(e.key==='Tab'){e.preventDefault();insertText(a,b,'  ');return;}
  if(e.key==='Enter'){e.preventDefault();const prior=code.value.slice(0,a).split('\n').at(-1)||'';const indent=(prior.match(/^\s*/)||[''])[0];const opens=/\{\s*$/.test(prior);insertText(a,b,'\n'+indent+(opens?'  ':''));return;}
  if(a!==b)return;
  const matches={'(':')','[':']','{':'}','"':'"'};
  if(matches[e.key]){e.preventDefault();insertText(a,b,e.key+matches[e.key],1);return;}
  if(')]}"'.includes(e.key)&&code.value[a]===e.key){e.preventDefault();code.selectionStart=code.selectionEnd=a+1;highlightEditor();}
 });
 window.utAdvancedRefreshHighlight=highlightEditor;
 document.body.appendChild(open);
 let scripts=[],projectId='',active=-1;
 let resourceSequence=0;
 const resourceSize=v=>Number.isFinite(v)?(v>=1024?(v/1024).toFixed(1)+' KB':v+' B'):'—';
 async function refreshV2Resources(){
   if(!dialog.open || !projectId || document.hidden)return;
   const seq=++resourceSequence;
   try{
     const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-resources',{credentials:'include',cache:'no-store'});
     if(!r.ok)throw Error('http '+r.status);
     const data=await r.json();
     if(seq!==resourceSequence || !dialog.open)return;
     const live=data.live===true, m=data.metrics||{};
     $('utV2MonitorState').textContent=live?'● متصل':'○ غير متصل';
     $('utV2Heap').textContent=live?resourceSize(m.heap_free):'—';
     $('utV2Block').textContent=live?resourceSize(m.heap_block):'—';
     $('utV2Stack').textContent=live?resourceSize(m.stack_low):'—';
     $('utV2FS').textContent=live&&m.fs_total?((m.fs_used/m.fs_total*100).toFixed(1)+'% ('+resourceSize(m.fs_used)+' / '+resourceSize(m.fs_total)+')'):'—';
     const warns=Array.isArray(data.warnings)?data.warnings:[];
     const alert=$('utV2MonitorWarning');
     const labels={stack_critical:'خطر: Stack المتبقية أقل من 512 بايت',stack_warning:'تحذير: Stack أقل من 1024 بايت',heap_critical:'خطر: Heap أقل من 8 KB',heap_warning:'تحذير: Heap أقل من 15 KB',fs_critical:'خطر: LittleFS تجاوزت 95%',fs_warning:'تحذير: LittleFS تجاوزت 80%'};
     alert.textContent=!live?'لا تتوفر قراءات الذاكرة حاليًا.':warns.length?warns.map(w=>labels[w]||w).join(' — '):'';
     alert.dataset.severity=warns.some(w=>w.endsWith('critical'))?'critical':warns.length?'warning':'normal';
   }catch(e){if(seq!==resourceSequence)return;$('utV2MonitorState').textContent='○ غير متاح';$('utV2MonitorWarning').textContent='تعذر قراءة الذاكرة.';}
 }
 setInterval(()=>{if(dialog.open && !document.hidden)refreshV2Resources();},3000);

 const overview=$('utAdvOverview'),editPanel=$('utAdvEditPanel'),cards=$('utAdvCards'),board=$('utAdvBoard');

 // AI-approved UTAL rules are stored in the separate advanced-automation engine.
 // Show them read-only here; never feed them into the UTV2 PUT endpoint.
 const aiRulesSection=document.createElement('section');
 aiRulesSection.id='utAdvAiSavedRules';
 aiRulesSection.style.cssText='margin:14px 0;padding:12px;border:1px solid var(--ut-border,#64748b);border-radius:12px;';
 aiRulesSection.hidden=true;
 cards.insertAdjacentElement('afterend',aiRulesSection);
 async function refreshAiSavedRules(){
   const pid=projectId;
   aiRulesSection.hidden=true;
   try{
     const response=await fetch('/api/projects/'+encodeURIComponent(pid)+'/advanced-automation',{credentials:'include',cache:'no-store'});
     if(!response.ok)throw Error('HTTP '+response.status);
     const payload=await response.json();
     if(pid!==projectId||!dialog.open)return;
     aiRulesSection.replaceChildren();
     const heading=document.createElement('h3');heading.textContent='قواعد الذكاء الاصطناعي المحفوظة (محرك مستقل)';aiRulesSection.append(heading);
     const note=document.createElement('p');note.textContent='تُعرض هنا للمراجعة فقط. لا تُنقل إلى محرك V2 ولا تتغير حالة تشغيلها من هذه القائمة.';aiRulesSection.append(note);
     const rules=Array.isArray(payload.scripts)?payload.scripts:[];
     if(!rules.length){const empty=document.createElement('p');empty.textContent='لا توجد قواعد ذكاء اصطناعي محفوظة.';aiRulesSection.append(empty);}
     rules.forEach(rule=>{
       const item=document.createElement('details');item.style.cssText='margin:8px 0;padding:8px;border:1px solid #64748b;border-radius:8px';
       const summary=document.createElement('summary');summary.textContent=(rule.title||rule.id||'أتمتة')+' — '+(rule.enabled?'مفعّلة في إعدادات السيرفر':'معطّلة');item.append(summary);
       const ident=document.createElement('p');ident.textContent='المعرّف: '+(rule.id||'غير محدد');item.append(ident);
       const code=document.createElement('pre');code.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;max-height:240px;overflow:auto';code.textContent=rule.source||rule.code||'';item.append(code);
       aiRulesSection.append(item);
     });
     if(payload.device_sync?.ok!==true){const warn=document.createElement('p');warn.textContent='⚠ لم يتم تأكيد مزامنة هذه القواعد مع الجهاز.';aiRulesSection.append(warn);}
     aiRulesSection.hidden=false;
   }catch(error){if(pid!==projectId||!dialog.open)return;aiRulesSection.replaceChildren();aiRulesSection.textContent='تعذر قراءة قواعد الذكاء الاصطناعي: '+error.message;aiRulesSection.hidden=false;}
 }

 let editing=false, dirtyNew=false, busy=false;
 const boardKey=()=> 'ut_adv_project_board_'+projectId;
 const boardValue=()=>board.value==='esp32'?'esp32':'esp8266';
 const applyBoard=()=>{for(const item of scripts)item.board=boardValue();};
 const enterList=()=>{editing=false;editPanel.hidden=true;overview.hidden=false;active=-1;renderCards();};
 const enterEdit=i=>{active=i;editing=true;overview.hidden=true;editPanel.hidden=false;$('utAdvEditHeading').textContent='تفاصيل الأتمتة';show();};
 const persistList=async()=>{if(busy)return false;busy=true;cards.setAttribute('aria-busy','true');applyBoard();try{const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-scripts',{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({scripts})});if(!r.ok)throw Error(await r.text());const saved=await r.json();scripts=Array.isArray(saved.scripts)?saved.scripts:scripts;lastSyncVersion=saved.device_sync?.version||'';status.textContent=syncText(saved.device_sync)+(saved.warning?' — '+saved.warning:'');localStorage.setItem(boardKey(),boardValue());return true;}catch(e){status.textContent='تعذر حفظ التغييرات: '+e.message;return false;}finally{busy=false;cards.removeAttribute('aria-busy');renderCards();}};
 function renderCards(){cards.replaceChildren();if(!scripts.length){const empty=document.createElement('p');empty.className='ut-automation-empty';empty.textContent='لا توجد أتمتات بعد';;cards.append(empty);return;}scripts.forEach((item,i)=>{const card=document.createElement('article');card.className='ut-auto-rule-card';const top=document.createElement('div');top.className='ut-auto-rule-label';const name=document.createElement('strong');name.textContent=item.title||('أتمتة '+(i+1));top.append(name);const actions=document.createElement('div');actions.className='ut-auto-rule-actions';const toggleButton=document.createElement('button');toggleButton.type='button';toggleButton.textContent=item.enabled?'مفعّل':'معطّل';toggleButton.className=item.enabled?'ut-auto-toggle-enabled':'ut-auto-toggle-disabled';toggleButton.setAttribute('aria-label',(item.enabled?'تعطيل':'تفعيل')+' الأتمتة '+(item.title||('رقم '+(i+1))));toggleButton.onclick=async()=>{const previous=item.enabled;item.enabled=!previous;renderCards();if(!await persistList()){item.enabled=previous;renderCards();}};const edit=document.createElement('button');edit.type='button';edit.textContent='تعديل';edit.onclick=()=>enterEdit(i);const del=document.createElement('button');del.type='button';del.textContent='حذف';del.className='ut-auto-delete';del.onclick=async()=>{if(!await utConfirm('هل تريد حذف الأتمتة «'+(item.title||'بدون اسم')+'»؟',{title:'حذف الأتمتة',ok:'حذف',danger:true}))return;const snapshot=scripts.slice();scripts.splice(i,1);renderCards();if(!await persistList()){scripts=snapshot;renderCards();}};actions.append(toggleButton,edit,del);card.append(top,actions);cards.append(card);});}
 
 const example=`timer lowWait = 30000;
timer highWait = 20000;
void loop() {
  if (read(V1) <= 23.1 && relay(V3) == ON) {
    hold(lowWait);
    writePin(V3, OFF);
  } else {
    cancel(lowWait);
  }
  if (read(V1) >= 26.1 && relay(V3) == OFF) {
    hold(highWait);
    writePin(V3, ON);
  } else {
    cancel(highWait);
  }
}`;
 let lastSyncVersion='',syncRequestSeq=0;
 function syncText(sync){
   if(!sync)return 'لم تتوفر حالة المزامنة بعد.';
   if(!sync.connected)return 'تم الحفظ على السيرفر فقط؛ الجهاز غير متصل. أعد الحفظ بعد الاتصال لإرسال V2.';
   if(sync.disabled){
     if(sync.stop_confirmed)return '✓ تم تأكيد تعطيل تنفيذ الأتمتة على الجهاز؛ الخوارزمية المحفوظة لم تُحذف.';
     return 'الأتمتة معطّلة على السيرفر؛ لم يتم تأكيد إيقافها في جلسة الجهاز الحالية.';
   }
   if(sync.ok===true && sync.active===true)return '✓ تم تأكيد تخزين الحزمة، وآخر تأكيد لتفعيل '+(sync.armed_count||0)+' أتمتة مستقلة في جلسة الجهاز الحالية. عند إعادة الاتصال يلزم تفعيل جديد.';
   if(sync.ok===true)return '✓ تم تأكيد تخزين حزمة V2؛ لم يتم تأكيد تفعيل المخارج في الجلسة الحالية.';
   if(sync.ok===false)return '⚠ لم يؤكد الجهاز تخزين خوارزمية V2؛ راجع حالة النقل.';
   return 'الجهاز متصل؛ لم يتم إثبات تحميل خوارزمية V2 الحالية بعد.';
 }
 async function refreshAdvancedSync(){
   if(!dialog.open || !projectId)return;
   const seq=++syncRequestSeq;
   try{
     const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-scripts',{credentials:'include',cache:'no-store'});
     if(!r.ok)return;
     const data=await r.json();
     if(seq!==syncRequestSeq || !dialog.open)return;
     if(!lastSyncVersion || lastSyncVersion===data.device_sync?.version){
       status.textContent=syncText(data.device_sync);
     }
   }catch(_e){}
 }
 setInterval(()=>{if(dialog.open)refreshAdvancedSync();},3000);
 const project=()=>{if(typeof projects==='undefined'||typeof activeProjectId==='undefined'||activeProjectId==null)return null;return projects.find(p=>String(p.id)===String(activeProjectId))||null;};
 const updateVisibility=()=>{open.hidden=true;};
 new MutationObserver(updateVisibility).observe($('widgetGrid'),{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(updateVisibility).observe(document.body,{attributes:true,attributeFilter:['class']});
 const updateActivation=()=>{const activeOn=!!enabled.checked;toggle.textContent=activeOn?'✓ الأتمتة مفعّلة':'○ تفعيل الأتمتة';toggle.classList.toggle('adv-toggle-on',activeOn);toggle.setAttribute('aria-pressed',String(activeOn));toggle.disabled=active<0;activationHint.textContent=activeOn?'عند حفظ ومزامنة هذه الأتمتة، سيرسل النظام أمر تفعيل مستقل إلى ESP بعد التحقق من التخزين. افصل الأحمال أثناء الاختبار.':'الأتمتة معطّلة؛ لن يُفعّل كودها على الجهاز عند الحفظ، وستبقى محفوظة في LittleFS.';};
 toggle.onclick=()=>{if(active<0)return;enabled.checked=!enabled.checked;updateActivation();status.textContent=enabled.checked?'تم اختيار التفعيل. اضغط حفظ ومزامنة مع الجهاز لتطبيقه.':'تم اختيار التعطيل. اضغط حفظ ومزامنة مع الجهاز لتطبيقه.';};
 const saveLocal=()=>{if(active<0||!scripts[active])return;scripts[active].title=title.value.trim();scripts[active].source=code.value;scripts[active].board=boardValue();if(scripts[active].language==='utcpp2'||/;|\b(INT|FLOAT|BOOL)\b|VOID\s+\w+\s*\(/.test(code.value))scripts[active].language='utcpp2';scripts[active].enabled=enabled.checked;};
 const show=()=>{select.replaceChildren();scripts.forEach((r,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=r.title||('أتمتة '+(i+1));select.append(o);});const r=scripts[active];select.value=String(active);title.value=r?.title||'';code.value=r?.source??r?.code??'';enabled.checked=!!r?.enabled;title.disabled=code.disabled=enabled.disabled=active<0;updateActivation();highlightEditor();};
 // Opening the widget uses the same editor entry point that worked in the header.
 // No global pointer listeners: they can interfere with other widget controls.
 open.onclick=async()=>{const p=project();if(!(p&&(p.serverId||p.id))||(p.utAccess && p.utAccess!=='owner'))return;projectId=String(p.serverId||p.id);status.textContent='جار تحميل الأتمتة...';dialog.showModal();try{const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-scripts',{credentials:'include'});if(!r.ok)throw Error(await r.text());const data=await r.json();scripts=Array.isArray(data.scripts)?data.scripts:[];board.value=scripts[0]?.board==='esp32'?'esp32':scripts[0]?.board==='esp8266'?'esp8266':localStorage.getItem(boardKey())==='esp32'?'esp32':'esp8266';active=-1;enterList();refreshAiSavedRules();lastSyncVersion=data.device_sync?.version||'';status.textContent=syncText(data.device_sync);refreshV2Resources();}catch(e){status.textContent='تعذر التحميل: '+e.message;}};
 window.utAdvancedOpenEditor=()=>open.onclick();
 $('utAdvClose').onclick=()=>dialog.close();
 $('utAdvBack').onclick=async()=>{if(!editing)return;if(!await utConfirm('العودة دون حفظ التعديلات الحالية؟',{title:'تجاهل التعديلات',ok:'العودة'}))return;if(dirtyNew&&active>=0)scripts.splice(active,1);dirtyNew=false;enterList();};
 board.onchange=async()=>{localStorage.setItem(boardKey(),boardValue());if(scripts.length){const before=scripts.map(item=>item.board);applyBoard();if(!await persistList()){scripts.forEach((item,i)=>item.board=before[i]);board.value=before[0]==='esp32'?'esp32':'esp8266';}}else status.textContent='تم اختيار نوع اللوحة لهذا المشروع. سيُطبّق على الأتمتات الجديدة.';};
 $('utAdvSendAll').onclick=async()=>{
   if(busy)return;
   if(!scripts.length){status.textContent='لا توجد أتمتات لإرسالها.';return;}
   if(!await utConfirm('سيُعاد إرسال جميع الأتمتات المحفوظة إلى جهاز ESP وإعادة تطبيق حالات تفعيلها. قد يتوقف التنفيذ مؤقتًا خلال النقل. هل تريد المتابعة؟',{title:'إرسال جميع الأتمتات',ok:'إرسال الكل'}))return;
   busy=true;
   const sendButton=$('utAdvSendAll');sendButton.disabled=true;
   status.textContent='جار إرسال جميع الأتمتات إلى الجهاز...';
   try{
     const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-scripts',{
       method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({scripts,force_resend:true})
     });
     if(!r.ok)throw Error(await r.text());
     const data=await r.json();scripts=Array.isArray(data.scripts)?data.scripts:scripts;
     lastSyncVersion=data.device_sync?.version||'';
     status.textContent=syncText(data.device_sync)+(data.warning?' — '+data.warning:'');
     renderCards();
   }catch(e){status.textContent='تعذر إرسال الأتمتات: '+e.message;}
   finally{busy=false;sendButton.disabled=false;}
 };
 $('utAdvAdd').onclick=()=>{if(scripts.length>=15){status.textContent='الحد الأقصى 15 أتمتة';return;}scripts.push({id:'adv_'+Date.now().toString(36),title:'أتمتة جديدة',enabled:false,code:example,source:example,board:boardValue(),language:'utcpp2'});dirtyNew=true;enterEdit(scripts.length-1);};
 $('utAdvExample').onclick=async()=>{if(active<0)return;if(code.value.trim()&&!await utConfirm('هل تريد استبدال النص الحالي بالمثال؟',{title:'إدراج مثال',ok:'استبدال'}))return;code.value=example;highlightEditor();};
 const downloadUT=(value,name)=>{const blob=new Blob([value],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 $('utAdvFormat').onclick=()=>{
  if(active<0)return;
  let depth=0;const formatted=code.value.split('\n').map(row=>{
   const line=row.trim();if(!line)return '';
   if(/^}/.test(line))depth=Math.max(0,depth-1);
   const text='  '.repeat(Math.min(depth,20))+line;
   if(/\{\s*(?:\/\/.*)?$/.test(line))depth=Math.min(20,depth+1);
   return text;
  }).join('\n');
  code.value=formatted;code.dispatchEvent(new Event('input',{bubbles:true}));
 };
 $('utAdvExportSource').onclick=()=>{if(active<0)return;downloadUT(code.value,(title.value||'Automation').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,50)+'.utal');};
 $('utAdvImportSource').onclick=()=>{if(active>=0)$('utAdvImportFile').click();};
 $('utAdvImportFile').onchange=async function(){
  try{const f=this.files?.[0];if(!f)return;if(f.size>20000)throw Error('الملف كبير جدًا');const src=await f.text();if(src.length>3400)throw Error('الكود أطول من الحد الحالي لمحرر الأتمتة');if(code.value.trim()&&!await utConfirm('هل تريد استبدال الكود الحالي بمحتوى ملف UTAL؟',{title:'استيراد كود',ok:'استيراد'}))return;code.value=src;code.dispatchEvent(new Event('input',{bubbles:true}));}
  catch(e){status.textContent='تعذر فتح ملف UTAL: '+e.message;}
  finally{this.value='';}
 };

 // IDE development tools: deliberately isolated from the ESP sync endpoint.
 const devResult=$('utAdvDevResult');
 const copyErrorsButton=$('utAdvCopyErrors');
 copyErrorsButton.addEventListener('click',async()=>{
   const text=devResult.textContent||'';
   if(devResult.hidden||devResult.dataset.kind!=='error'||!text.trim())return;
   try{
     if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);}
     else{
       const temp=document.createElement('textarea');temp.value=text;temp.setAttribute('readonly','');temp.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';document.body.appendChild(temp);temp.select();const copied=document.execCommand('copy');temp.remove();if(!copied)throw Error('لم يُسمح بالنسخ');
     }
     copyErrorsButton.textContent='تم النسخ ✓';
     clearTimeout(copyErrorsButton._resetLabel);
     copyErrorsButton._resetLabel=setTimeout(()=>{copyErrorsButton.textContent='نسخ الأخطاء';},1800);
   }catch(err){copyErrorsButton.textContent='تعذّر النسخ';clearTimeout(copyErrorsButton._resetLabel);copyErrorsButton._resetLabel=setTimeout(()=>{copyErrorsButton.textContent='نسخ الأخطاء';},2000);}
 });
 const devShow=x=>{const message=typeof x==='string'?x:JSON.stringify(x,null,2);devResult.hidden=false;devResult.textContent=message;const isObject=x&&typeof x==='object';const compilerError=isObject&&(x.ok===false||(Array.isArray(x.diagnostics)&&x.diagnostics.some(d=>d.severity==='error')));const passed=isObject&&x.ok===true&&typeof x.status==='string'&&x.status.startsWith('اجتاز الكود');devResult.dataset.kind=compilerError?'error':passed?'success':/خطأ|أخطاء|تعذر|غير صالح|غير معرّف|فشل/.test(message)?'error':/تحذير|⚠|warning/.test(message)?'warning':/اجتاز|تم تجهيز|نجاح/.test(message)?'success':'info';copyErrorsButton.hidden=devResult.dataset.kind!=='error';copyErrorsButton.textContent='نسخ الأخطاء';};
 const classifyStatus=()=>{const t=status.textContent||'';status.dataset.kind=/تعذر|خطأ|فشل|رفض|غير صالحة/.test(t)?'error':/غير متصل|⚠|بانتظار/.test(t)?'warning':/تم حفظ|✓|تم نسخ|تم اللصق/.test(t)?'success':'info';};
 new MutationObserver(classifyStatus).observe(status,{childList:true,characterData:true,subtree:true});
 const devRequest=async(kind,extra={})=>{
   saveLocal();if(active<0||!projectId)throw Error('اختر مشروعًا وأتمتة أولاً');
   const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/utal-'+kind,{
     method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({source:code.value,board:$('utAdvBoard').value,...extra})
   });
   if(!r.ok)throw Error((await r.text()).slice(0,400));
   return await r.json();
 };
 async function checkSource(){
   const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-compile',{
     method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
     body:JSON.stringify({source:code.value,board:boardValue()})
   });
   if(!r.ok)throw Error((await r.text()).slice(0,400));
   const result=await r.json();
   compilerDiagnostics=Array.isArray(result.diagnostics)?result.diagnostics:[];
   highlightEditor();
   if(!result.ok){devShow({ok:false,diagnostics:compilerDiagnostics});return false;}
   devShow({ok:true,status:'اجتاز الكود فحص مترجم V2؛ لا يعني ذلك تشغيل الجهاز',...result});
   return true;
 }
 $('utAdvCheck').onclick=async()=>{try{devShow('جار فحص الصياغة...');await checkSource();}catch(e){devShow('خطأ: '+e.message);}};
 $('utAdvV2Check').onclick=async()=>{
   try{
     saveLocal();if(active<0||!projectId)throw Error('اختر أتمتة أولاً');
     devShow('جار فحص محرك V2 على السيرفر (دون حفظ أو تشغيل)...');
     const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-compile',{
       method:'POST',credentials:'include',headers:{'Content-Type':'application/json'},
       body:JSON.stringify({source:code.value,board:$('utAdvBoard').value})
     });
     if(!r.ok)throw Error((await r.text()).slice(0,350));
     const result=await r.json();
     if(!result.ok)devShow({ok:false,diagnostics:result.diagnostics,warning:'فحص V2 فقط، لم يُحفظ أي شيء'});
     else devShow({ok:true,status:'اجتاز الكود فحص V2 على السيرفر فقط',...result});
   }catch(e){devShow('خطأ V2: '+e.message);}
 };

 fullscreenTestButton.addEventListener('click',async()=>{if(dialog.classList.contains('ut-fullscreen-test-visible')){setTestVisible(false);code.focus({preventScroll:true});return;}setTestVisible(true);devShow('جار فحص الصياغة...');try{await checkSource();}catch(e){devShow('خطأ: '+e.message);}});
 $('utAdvSimulate').onclick=async()=>{
   try{
     const raw=await window.utPrompt('قيم الفيرجوال للمحاكاة بصيغة JSON (مثل {"V5":1})','{"V5":1}',{title:'ULTRA TECH · قيم المحاكاة',confirmLabel:'متابعة'});
     if(raw===false)return;
     const inputs=JSON.parse(raw);
     if(!inputs||typeof inputs!=='object'||Array.isArray(inputs))throw Error('صيغة القيم غير صحيحة');
     const value=await window.utPrompt('عدد ثواني المحاكاة (من 0 إلى 7200)','60',{title:'ULTRA TECH · مدة المحاكاة',confirmLabel:'تشغيل المحاكاة'});
     if(value===false)return;
     const seconds=Number(value);
     if(!Number.isInteger(seconds)||seconds<0||seconds>7200)throw Error('مدة غير صالحة');
     devShow('جار تنفيذ المحاكاة محليًا على السيرفر دون الاتصال بالجهاز...');
     devShow(await devRequest('simulate',{inputs,seconds}));
   }catch(e){devShow('خطأ المحاكاة: '+e.message);}
 };
 $('utAdvExport').onclick=async()=>{
   try{
     devShow('جار تجهيز كود Arduino...');
     const result=await devRequest('export');
     const blob=new Blob([result.sketch],{type:'text/plain;charset=utf-8'});
     const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=result.filename;
     document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
     devShow(result.warning||'تم تجهيز ملف Arduino التجريبي.');
   }catch(e){devShow('تعذر التصدير: '+e.message);}
 };

 $('utAdvSave').onclick=async()=>{if(!await utConfirm('هل تريد حفظ الأتمتة ومزامنتها مع جهاز ESP؟',{title:'حفظ الأتمتة',ok:'حفظ ومزامنة'}))return;saveLocal();applyBoard();if(scripts.some(s=>!s.title||!(s.source??s.code??'').trim())){status.textContent='أدخل الاسم والكود لكل أتمتة';if(dialog.classList.contains('ut-editor-expanded'))setTestVisible(true);return;}
 status.textContent='جار فحص الكود قبل الحفظ...';try{if(!await checkSource()){status.textContent='تعذر الحفظ: راجع تفاصيل الخطأ وحالة تعريفات Arduino الظاهرة داخل المحرر.';if(dialog.classList.contains('ut-editor-expanded'))setTestVisible(true);return;}
 status.textContent='جار الحفظ...';const r=await fetch('/api/projects/'+encodeURIComponent(projectId)+'/automation-v2-scripts',{method:'PUT',credentials:'include',headers:{'Content-Type':'application/json'},body:JSON.stringify({scripts})});if(!r.ok)throw Error(await r.text());const saved=await r.json();scripts=saved.scripts;dirtyNew=false;if(dialog.classList.contains('ut-editor-expanded'))setExpanded(false);enterList();lastSyncVersion=saved.device_sync?.version||'';status.textContent=syncText(saved.device_sync)+(saved.warning?' — '+saved.warning:'');if(!scripts.some(s=>s.enabled))status.textContent+=' جميع الأتمتات معطّلة حاليًا.';}catch(e){status.textContent='تعذر الحفظ: '+e.message;if(dialog.classList.contains('ut-editor-expanded')){setTestVisible(true);devShow('تعذر الحفظ: '+e.message);}const match=String(e.message).match(/(?:السطر|line)\s*(\d+)/i);if(match){editorErrors.add(Math.max(0,Number(match[1])-1));highlightEditor();}}};
 updateVisibility();
})();
