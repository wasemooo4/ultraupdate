function flowerNum(value,fallback,min,max){const n=Number(value);return Number.isFinite(n)?Math.max(min,Math.min(max,n)):fallback;}
function flowerGeometry(count,sizePct,diameter=100,coreSizePct=19,distancePct=35,valueSize=14){
 // Each setting is normalized independently. No setting changes another setting.
 return {size:flowerNum(sizePct,22,5,60),distance:flowerNum(distancePct,35,0,70),coreSize:flowerNum(coreSizePct,19,5,45),valueSize:flowerNum(valueSize,14,6,48)};
}
let flowerResizeObserver=null;
function fitFlowerIndicators(){
 if(flowerResizeObserver)flowerResizeObserver.disconnect();
 const sizeStage=stage=>{
  const orbit=stage.querySelector('.flower-orbit'),card=stage.closest('.flower-widget');
  if(!orbit||!card)return;
  const stageWidth=stage.clientWidth,stageHeight=stage.clientHeight;
  const diameter=Math.floor(Math.min(stageWidth,stageHeight)*.985);
  if(diameter<20)return;
  const size=flowerNum(card.dataset.flowerPetalSize,22,5,60);
  const distance=flowerNum(card.dataset.flowerDistance,35,0,70);
  const core=flowerNum(card.dataset.flowerCoreSize,19,5,45);
  const valueSize=flowerNum(card.dataset.flowerValueSize,14,6,48);
  const coreTextSize=flowerNum(card.dataset.flowerCoreTextSize,12,6,36);
  const nameSize=flowerNum(card.dataset.flowerNameSize,11,6,32);
  orbit.style.width=diameter+'px';orbit.style.height=diameter+'px';
  orbit.style.setProperty('--flower-size',diameter+'px');
  orbit.style.setProperty('--flower-petal-size',size+'%');
  orbit.style.setProperty('--flower-core-size',core+'%');
  orbit.style.setProperty('--flower-value-font-size',valueSize+'px');
  orbit.style.setProperty('--flower-core-font-size',coreTextSize+'px');
  orbit.style.setProperty('--flower-name-font-size',nameSize+'px');
  const petals=[...card.querySelectorAll('.flower-petal')];
  petals.forEach((petal,index)=>{const angle=(360/Math.max(1,petals.length))*index*Math.PI/180;const x=50+Math.sin(angle)*distance;const y=50-Math.cos(angle)*distance;petal.style.left=x+'%';petal.style.top=y+'%';});
 };
 const stages=Array.from(widgetGrid.querySelectorAll('.flower-stage')).filter(stage=>!stage.closest('[hidden]'));
 if(typeof ResizeObserver!=='undefined'){
  flowerResizeObserver=new ResizeObserver(entries=>entries.forEach(entry=>sizeStage(entry.target)));
  stages.forEach(stage=>flowerResizeObserver.observe(stage));
 }else{
  stages.forEach(sizeStage);
  window.addEventListener('resize',()=>widgetGrid.querySelectorAll('.flower-stage').forEach(sizeStage),{passive:true});
 }
}
let selectedProjectResizeId=null;
