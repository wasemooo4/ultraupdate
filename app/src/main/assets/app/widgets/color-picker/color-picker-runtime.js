const UT_COLOR_CHOICES=['#35d0ba','#79b8a9','#6c91b2','#8b90b9','#b498b4','#c6a17e','#bb857c','#91a781','#d0b982','#8199a3'];
function utBuildColorPalette(){
 const holder=document.getElementById('utColorPalette');if(!holder)return;
 const ids=['gaugeColor','gaugeLowColor','gaugeMidColor','gaugeHighColor','onColor','offColor'];holder.replaceChildren();
 for(const id of ids){const input=document.getElementById(id);if(!input)continue;
  const group=document.createElement('div');group.className='ut-color-group';group.dataset.colorTarget=id;
  group.innerHTML=`<label>${input.closest('.field')?.querySelector('label')?.textContent||'اللون'}</label><div class="ut-color-swatches">${UT_COLOR_CHOICES.map(hex=>`<button type="button" class="ut-color-swatch" data-hex="${hex}" style="--swatch:${hex}" aria-label="${hex}" title="${hex}"></button>`).join('')}</div><div class="ut-color-custom"><button type="button" class="ut-color-custom-trigger">🎨 لون مخصص</button><input type="text" class="ut-color-hex" maxlength="7" dir="ltr" aria-label="كود اللون" placeholder="#35d0ba"></div>`;
  const hex=group.querySelector('.ut-color-hex');const trigger=group.querySelector('.ut-color-custom-trigger');
  function sync(){hex.value=input.value.toLowerCase();group.querySelectorAll('.ut-color-swatch').forEach(b=>b.classList.toggle('selected',b.dataset.hex.toLowerCase()===input.value.toLowerCase()));}
  group.querySelectorAll('[data-hex]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.hex;input.dispatchEvent(new Event('input',{bubbles:true}));sync();}));
  trigger.addEventListener('click',()=>utOpenModernColorPicker(input,group));
  hex.addEventListener('change',()=>{const v=hex.value.trim();if(/^#[0-9a-fA-F]{6}$/.test(v)){input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));}sync();});
  input.addEventListener('input',sync);group.utSync=sync;const parent=(id==='onColor'||id==='offColor')?input.closest('.field'):holder;parent.appendChild(group);sync();
 }
}
function utSyncColorPalette(){const multi=document.getElementById('gaugeColorMode').value==='multi';document.querySelectorAll('#utColorPalette .ut-color-group').forEach(g=>{g.hidden=multi?g.dataset.colorTarget==='gaugeColor':g.dataset.colorTarget!=='gaugeColor';g.utSync?.();});document.querySelectorAll('#buttonFields .ut-color-group').forEach(g=>g.utSync?.());}

const UT_MY_COLORS_KEY='ultratech_my_custom_colors_v1';
function utMyColors(){try{return JSON.parse(localStorage.getItem(UT_MY_COLORS_KEY)||'[]').filter(c=>/^#[0-9a-f]{6}$/i.test(c)).slice(0,40);}catch(_){return [];}}
function utStoreColor(hex){const colors=utMyColors().filter(c=>c.toLowerCase()!==hex.toLowerCase());colors.unshift(hex.toLowerCase());try{localStorage.setItem(UT_MY_COLORS_KEY,JSON.stringify(colors.slice(0,40)));}catch(_){}}
function utRgbHex(r,g,b){return '#'+[r,g,b].map(x=>Math.max(0,Math.min(255,Math.round(x))).toString(16).padStart(2,'0')).join('');}
function utHsvRgb(h,s,v){const f=n=>{const k=(n+h/60)%6;return(v-v*s*Math.max(Math.min(k,4-k,1),0))*255;};return utRgbHex(f(5),f(3),f(1));}
function utRgbHsv(hex){const [r,g,b]=[1,3,5].map(n=>parseInt(hex.slice(n,n+2),16)/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min;let hue=0;if(d){if(max===r)hue=((g-b)/d)%6;else if(max===g)hue=(b-r)/d+2;else hue=(r-g)/d+4;hue=(hue*60+360)%360;}return [hue,max===0?0:d/max,max];}
function utOpenModernColorPicker(input,group){
 document.querySelector('.ut-color-custom-picker')?.remove();
 let [hue,sat,val]=utRgbHsv(input.value||'#35d0ba');
 const box=document.createElement('div');box.className='ut-color-custom-picker';
 box.innerHTML='<div class="ut-color-sv"><span class="ut-color-sv-dot"></span></div><input class="ut-color-picker-hue" type="range" min="0" max="359" value="175" aria-label="درجة اللون"><div class="ut-color-picker-controls"><span class="ut-color-preview"></span><input class="ut-color-custom-hex" maxlength="7" dir="ltr" aria-label="كود اللون المخصص" style="width:108px;max-width:45%;border:1px solid #43617d;border-radius:8px;padding:8px;background:#091727;color:#fff"><button type="button" class="ut-color-save ut-color-custom-trigger">حفظ في ألواني</button><button type="button" class="ut-color-cancel ut-color-custom-trigger">إغلاق</button></div><label style="font-size:11px;color:#adced8">ألواني المخصصة</label><div class="ut-color-my-swatches"></div>';
 group.appendChild(box);const area=box.querySelector('.ut-color-sv'),range=box.querySelector('.ut-color-picker-hue'),hexField=box.querySelector('.ut-color-custom-hex');
 function update(){const c=utHsvRgb(hue,sat,val);input.value=c;input.dispatchEvent(new Event('input',{bubbles:true}));box.style.setProperty('--picker-hue',hue);box.style.setProperty('--sx',sat*100+'%');box.style.setProperty('--sy',(1-val)*100+'%');box.style.setProperty('--preview',c);hexField.value=c;range.value=String(Math.round(hue));}
 function drawMy(){const slot=box.querySelector('.ut-color-my-swatches');slot.replaceChildren();for(const c of utMyColors()){const b=document.createElement('button');b.type='button';b.style.setProperty('--swatch',c);b.title=c;b.setAttribute('aria-label',c);b.onclick=()=>{[hue,sat,val]=utRgbHsv(c);update();};slot.appendChild(b);}}
 function pick(e){const r=area.getBoundingClientRect();sat=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));val=1-Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));update();}
 area.addEventListener('pointerdown',e=>{area.setPointerCapture(e.pointerId);pick(e);});area.addEventListener('pointermove',e=>{if(area.hasPointerCapture(e.pointerId))pick(e);});
 range.addEventListener('input',()=>{hue=Number(range.value);update();});hexField.addEventListener('change',()=>{if(/^#[0-9a-f]{6}$/i.test(hexField.value)){[hue,sat,val]=utRgbHsv(hexField.value);update();}});
 box.querySelector('.ut-color-save').onclick=()=>{utStoreColor(utHsvRgb(hue,sat,val));drawMy();showToast('تم حفظ اللون في ألواني المخصصة');};box.querySelector('.ut-color-cancel').onclick=()=>box.remove();
 update();drawMy();box.scrollIntoView({block:'nearest',behavior:'smooth'});
}
utBuildColorPalette();
document.getElementById('gaugeColorMode').addEventListener('change',utSyncColorPalette);