function extractValue(data){
 if(Array.isArray(data))return data.length?data[0]:"—";
 if(data&&typeof data==="object"){for(const k of ["value","data","result","V23","v","reading"])if(k in data){const v=data[k];if(Array.isArray(v))return v[0]??"—";if(v&&typeof v==="object")continue;return v??"—"}}
 return data===null||data===undefined?"—":data;
}
function formatValue(value,precision){
 if(typeof value==="number"&&Number.isFinite(value))return value.toFixed(Math.max(0,Math.min(10,precision)));
 if(typeof value==="string"&&value.trim()!==""&&Number.isFinite(Number(value))){return Number(value).toFixed(Math.max(0,Math.min(10,precision)))}
 return String(value);
}
function parseConnection(data){
 if(typeof data==="boolean")return data;
 if(typeof data==="string"){const s=data.trim().toLowerCase();if(["true","1","online","connected","متصل"].includes(s))return true;if(["false","0","offline","disconnected","غير متصل"].includes(s))return false;try{return parseConnection(JSON.parse(s))}catch(e){return null}}
 if(data&&typeof data==="object"){for(const k of ["isHardwareConnected","connected","online","status","isOnline","is_connected","device_status"])if(k in data){const v=data[k];if(typeof v==="boolean")return v;if(typeof v==="string"||typeof v==="number")return parseConnection(String(v))}}
 return null;
}
function updateCard(w){
 utFlowerLiveUpdate(w);
 const el=document.getElementById("val-"+w.id),upd=document.getElementById("upd-"+w.id),conn=document.getElementById("conn-"+w.id),card=document.querySelector(`[data-widget-id="${CSS.escape(w.id)}"]`);
 if(el){const value=String(w.value??"—");if(el.textContent!==value)el.textContent=value;}
 utInputLiveUpdate(w);
 utTerminalLiveUpdate(w);
 utGaugeLiveUpdate(w);
 utButtonLiveUpdate(w);
 if(upd)upd.textContent=w.updated||"";
 if(card){
  card.classList.toggle("ut-external-source",w.dataSource==="other");
  card.classList.toggle("ut-status-online",w.dataSource==="other"&&w.connected===true);
  card.classList.toggle("ut-status-offline",w.dataSource==="other"&&w.connected===false);
  card.style.setProperty("--c",widgetStatusColor(w));
 }
 if(typeof utScheduleWidgetValueFit==="function")utScheduleWidgetValueFit();
 const ledDot=document.getElementById("led-"+w.id);if(ledDot){ledDot.style.setProperty("--led-c",w.ledState===true?"#22c55e":w.ledState===false?"#ef4444":"#64748b");ledDot.title=w.ledState===true?"LED ON":w.ledState===false?"LED OFF":"LED status unknown";}
 if(conn){conn.className="connection "+(w.connected===true?"online":"offline");conn.textContent=w.connected===true?"متصل":w.connected===false?"غير متصل":"الحالة غير معروفة";}
}
function extractRemoteControlValue(data){
 const raw=extractValue(data);
 return raw;
}
function parseRemoteButtonState(data){
 const raw=extractRemoteControlValue(data);
 if(typeof raw==="boolean")return raw;
 const normalized=String(raw??"").trim().toLowerCase();
 if(["1","true","on","high","yes"].includes(normalized))return true;
 if(["0","false","off","low","no"].includes(normalized))return false;
 return null;
}
function parseValueLedState(data){
 const raw=extractRemoteControlValue(data);
 const numeric=typeof raw==="number"?raw:(String(raw??"").trim()===""?NaN:Number(String(raw).trim()));
 if(numeric===255)return true;
 if(numeric===0)return false;
 return null;
}
// WebSocket is the sole source of live pin readings. No per-widget value timers.
// Legacy interval fields remain inert only to read older saved designs safely.
// Only hardware-connection status uses its existing HTTP endpoint; pin values never poll.
// Live readings and external status are now WebSocket-only from ULTRA TECH.
// Keep the legacy scheduler name as a safe no-op for existing render paths.
function scheduleWidget(w,delay=0,projectId=activeProjectId){
  clearTimeout(refreshTimers[w.id]);delete refreshTimers[w.id];
}
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){stopTimers();stopProjectStatusPolling();return;}
 if(activeProjectId===null){startProjectStatusPolling();return;}
 const p=projects.find(x=>x.id===activeProjectId);if(!p)return;
 (p.widgets||[]).forEach((w,i)=>scheduleWidget(w,i*100,activeProjectId));
});
// إيقاف أي تحديثات مجدولة فور مغادرة التطبيق أو إخفاء الصفحة.
window.addEventListener("pagehide",()=>{stopTimers();stopProjectStatusPolling();});
render();
// يبدأ فحص حالة المشاريع من render فقط عندما تكون قائمة المشاريع ظاهرة.
setTimeout(()=>{if(!document.hidden)checkRemoteBackup(false);},900);
// تسجيل Service Worker عند الاستضافة عبر HTTPS فقط؛ لا يتدخل في APK/WebView أو file://.
if(location.protocol==="https:" && "serviceWorker" in navigator){
 window.addEventListener("load",async()=>{try{const reg=await navigator.serviceWorker.register("/app/service-worker.js",{scope:"/app/",updateViaCache:"none"});await reg.update();}catch(err){console.warn("Service worker update failed",err);}});
}


// UltraTech QR transfer: isolated addition; existing JSON and remote restore flows remain unchanged.
(()=>{
 const shareOverlay=document.getElementById('qrShareOverlay'),scanOverlay=document.getElementById('qrScanOverlay'),canvas=document.getElementById('qrShareCanvas'),ctx=canvas.getContext('2d');
 const shareCount=document.getElementById('qrShareCount'),shareProgress=document.getElementById('qrShareProgress'),scanCount=document.getElementById('qrScanCount'),scanProgress=document.getElementById('qrScanProgress'),scanStatus=document.getElementById('qrScanStatus'),video=document.getElementById('qrScanVideo');
 let frames=[],frameIndex=0,frameTimer=null,paused=false,scanStream=null,scanActive=false,scanDetector=null,scanRaf=0,lastScanAt=0,scanParts=new Map(),scanTransferId='',scanTotal=0;
 // Smaller payloads produce less-dense, easier-to-scan QR codes. A longer dwell time helps camera focus.
 const FRAME_CHUNK=360,FRAME_MS=700;
 function bytesToB64Url(bytes){let binary='';for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));return btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
 function b64UrlToText(value){const b64=value.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-value.length%4)%4);const bin=atob(b64),bytes=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);return new TextDecoder().decode(bytes);}
 function makeFrames(raw){const encoded=bytesToB64Url(new TextEncoder().encode(raw)),total=Math.ceil(encoded.length/FRAME_CHUNK),id=(Date.now().toString(36)+Math.random().toString(36).slice(2,7)).slice(-12);return Array.from({length:total},(_,i)=>`UTQR1|${id}|${i+1}|${total}|${encoded.slice(i*FRAME_CHUNK,(i+1)*FRAME_CHUNK)}`);}
 function paintFrame(text){if(!window.UltraQRCode)throw new Error('QR encoder unavailable');const qr=new UltraQRCode(0,window.UltraQRErrorCorrectLevel.L);qr.addData(text);qr.make();const n=qr.getModuleCount(),quiet=4,scale=Math.floor(canvas.width/(n+quiet*2)),size=scale*(n+quiet*2),offset=Math.floor((canvas.width-size)/2);ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#071321';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(qr.modules[r][c])ctx.fillRect(offset+(c+quiet)*scale,offset+(r+quiet)*scale,scale,scale);}
 function stopFrameTimer(){if(frameTimer)clearInterval(frameTimer);frameTimer=null;}
 function showFrame(){if(!frames.length)return;try{paintFrame(frames[frameIndex]);shareCount.textContent=`${frameIndex+1} / ${frames.length}`;shareProgress.style.width=`${((frameIndex+1)/frames.length)*100}%`;}catch(e){stopFrameTimer();showToast('تعذر إنشاء رمز QR.');}}
 function startFrames(){stopFrameTimer();paused=false;document.getElementById('qrSharePause').textContent='إيقاف مؤقت';showFrame();frameTimer=setInterval(()=>{if(!paused){frameIndex=(frameIndex+1)%frames.length;showFrame();}},FRAME_MS);}
 function openShare(raw,title){try{frames=makeFrames(raw);frameIndex=0;document.getElementById('qrShareTitle').textContent=title||'مشاركة عبر QR';document.getElementById('qrShareHelp').textContent=`تم تقسيم النسخة إلى ${frames.length} جزءاً. أبقِ الشاشة مضاءة ووجّه كاميرا الجهاز المستقبل نحو الرمز المتحرك.`;shareOverlay.hidden=false;document.body.style.overflow='hidden';startFrames();}catch(e){console.error(e);showToast('تعذر تجهيز بيانات QR للمشاركة.');}}
 window.shareProjectQR=function(id){try{const payload=backupPayload('single',id),project=projects.find(p=>String(p.id)===String(id));openShare(JSON.stringify(payload),`مشاركة مشروع: ${project?.name||''}`);}catch(e){showToast('تعذر تجهيز المشروع للمشاركة عبر QR.');}};
 document.getElementById('restoreQRBtn').addEventListener('click',()=>{closeToolsMenu();openScanner();});
 document.getElementById('qrSharePause').addEventListener('click',()=>{paused=!paused;document.getElementById('qrSharePause').textContent=paused?'استئناف':'إيقاف مؤقت';});
 document.getElementById('qrShareRestart').addEventListener('click',()=>{frameIndex=0;showFrame();});
 document.getElementById('qrShareClose').addEventListener('click',()=>{stopFrameTimer();shareOverlay.hidden=true;frames=[];document.body.style.overflow='';});
 function resetScanner(){scanActive=false;cancelAnimationFrame(scanRaf);scanRaf=0;if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null;}video.srcObject=null;}
 function updateScanProgress(){const count=scanParts.size;scanCount.textContent=scanTotal?`${count} / ${scanTotal} جزء مستلم`:'بانتظار أول رمز';scanProgress.style.width=scanTotal?`${count/scanTotal*100}%`:'0%';}
 function acceptFrame(value){if(typeof value!=='string'||!value.startsWith('UTQR1|'))return;const parts=value.split('|');if(parts.length!==5)return;const [,id,indexText,totalText,chunk]=parts,index=Number(indexText),total=Number(totalText);if(!/^[a-z0-9]+$/i.test(id)||!Number.isInteger(index)||!Number.isInteger(total)||total<1||total>10000||index<1||index>total||!chunk)return;
  if(scanTransferId&&scanTransferId!==id){scanParts.clear();scanTotal=0;}scanTransferId=id;scanTotal=total;if(!scanParts.has(index))scanParts.set(index,chunk);updateScanProgress();scanStatus.textContent=`تم استقبال الجزء ${index} من ${total}. حرّك الكاميرا ببطء أمام الرموز حتى يكتمل النقل.`;
  if(scanParts.size===scanTotal){resetScanner();try{let encoded='';for(let i=1;i<=scanTotal;i++){if(!scanParts.has(i))throw new Error('missing');encoded+=scanParts.get(i);}const raw=b64UrlToText(encoded);validateBackup(raw);scanOverlay.hidden=true;document.body.style.overflow='';showTransferPage('restore');transferText.value=raw;showImportPreview();document.getElementById('transferHelp').textContent='اكتمل استقبال QR والتحقق من سلامة النسخة. راجع تفاصيل المشاريع واختر طريقة الاستيراد ثم أكد العملية.';showToast('اكتمل استقبال النسخة عبر QR بنجاح.');scanParts.clear();scanTransferId='';scanTotal=0;}catch(e){scanStatus.textContent='اكتملت الأجزاء لكن تعذر التحقق من النسخة. أعد المسح من البداية.';scanParts.clear();scanTransferId='';scanTotal=0;updateScanProgress();}}
 }
 async function scanLoop(){if(!scanActive||!scanDetector)return;if(video.readyState>=2&&performance.now()-lastScanAt>90){lastScanAt=performance.now();try{const results=await scanDetector.detect(video);for(const result of results)acceptFrame(result.rawValue);}catch(e){}}if(scanActive)scanRaf=requestAnimationFrame(scanLoop);}
 async function startScanner(){if(scanActive)return;if(!('BarcodeDetector'in window)){scanStatus.textContent='هذا المتصفح لا يدعم قراءة QR بالكاميرا. استخدم متصفحاً حديثاً يدعم مسح رموز QR.';return;}try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('camera unavailable');scanDetector=new BarcodeDetector({formats:['qr_code']});scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});video.srcObject=scanStream;await video.play();scanActive=true;scanStatus.textContent='الكاميرا تعمل. وجّهها نحو الرمز المتحرك على الجهاز المرسل.';scanLoop();}catch(e){resetScanner();scanStatus.textContent='تعذر تشغيل الكاميرا. تحقق من صلاحية الكاميرا وأن التطبيق يعمل عبر HTTPS.';}}
 function openScanner(){scanParts.clear();scanTransferId='';scanTotal=0;updateScanProgress();scanStatus.textContent='جارٍ تشغيل الكاميرا...';scanOverlay.hidden=false;document.body.style.overflow='hidden';startScanner();}
 document.getElementById('qrScanClose').addEventListener('click',()=>{resetScanner();scanOverlay.hidden=true;document.body.style.overflow='';scanParts.clear();scanTransferId='';scanTotal=0;});
 window.addEventListener('pagehide',()=>{stopFrameTimer();resetScanner();});
})();

