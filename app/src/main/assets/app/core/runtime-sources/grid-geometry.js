function gridGeometryForLegacySlot(p,slot){
 let row=0,start=0,capacity=3;
 for(;row<1000;row++){capacity=Math.max(1,Math.min(6,parseInt(p.rowColumns?.[row],10)||Math.max(1,Math.min(6,parseInt(p.layoutColumns,10)||3))));if(slot<start+capacity)break;start+=capacity;}
 const col=Math.max(0,slot-start),x=Math.floor(col*12/capacity),next=Math.floor((col+1)*12/capacity);
 return {x,y:row*4,w:Math.max(1,next-x),h:4};
}
function gridRectOverlaps(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;}
function gridPlacementFree(widgets,id,x,y,w,h){const candidate={x,y,w,h};return !(widgets||[]).some(item=>item.id!==id&&!((widgets||[]).some(f=>f.type==="folder"&&String(f.id)===String(item.folderId)))&&Number.isFinite(Number(item.gridX))&&gridRectOverlaps(candidate,{x:Number(item.gridX)||0,y:Number(item.gridY)||0,w:Math.max(1,Number(item.gridW)||4),h:Math.max(1,Number(item.gridH)||4)}));}
function findNearestGridPlacement(widgets,id,x,y,w,h){
 // Search outward from the requested cell. Work is bounded by occupied area,
 // and the first ring containing a free cell is always the nearest candidate.
 const items=(widgets||[]).filter(item=>item.id!==id&&!((widgets||[]).some(f=>f.type==="folder"&&String(f.id)===String(item.folderId)))&&Number.isFinite(Number(item.gridX))&&Number.isFinite(Number(item.gridY)));
 const maxY=Math.min(4000,Math.max(y+160,...items.map(item=>(Number(item.gridY)||0)+Math.max(1,Number(item.gridH)||4)+h+8)));
 const maxRadius=Math.max(12,Math.min(500,Math.max(maxY-y,12)+12));
 for(let radius=0;radius<=maxRadius;radius++){
  let best=null,bestScore=Infinity;
  const y0=Math.max(0,y-radius),y1=Math.min(maxY,y+radius);
  for(let yy=y0;yy<=y1;yy++){
   const dy=Math.abs(yy-y);if(dy>radius)continue;
   const rem=radius-dy;
   const candidates=rem===0?[x]:[x-rem,x+rem];
   for(const rawX of candidates){const xx=Math.max(0,Math.min(12-w,rawX));
    if(!gridPlacementFree(widgets,id,xx,yy,w,h))continue;
    const score=Math.abs(xx-x)+Math.abs(yy-y)*1.15;
    if(score<bestScore){best={x:xx,y:yy,width:w,height:h};bestScore=score;}
   }
  }
  if(best)return best;
 }
 return null;
}
function ensureGridGeometry(p,widgets){
 const resolution=Math.max(1,Number(p.gridResolution)||6);
 (widgets||[]).forEach((w,i)=>{if(Number.isFinite(Number(w.gridX))&&Number.isFinite(Number(w.gridY))&&Number(w.gridW)>0&&Number(w.gridH)>0){if(resolution!==12){w.gridX=Math.round(Number(w.gridX)*2);w.gridY=Math.round(Number(w.gridY)*2);w.gridW=Math.max(1,Math.round(Number(w.gridW)*2));w.gridH=Math.max(1,Math.round(Number(w.gridH)*2));}}else{const slot=Number.isInteger(Number(w.slot))&&Number(w.slot)>=0?Number(w.slot):i;const g=gridGeometryForLegacySlot(p,slot);w.gridX=g.x;w.gridY=g.y;w.gridW=g.w;w.gridH=g.h;}
  // Keep stored geometry within the actual 12-column canvas and supported row range.
  w.gridW=Math.max(1,Math.min(12,Math.round(Number(w.gridW)||4)));
  w.gridH=Math.max(1,Math.min(40,Math.round(Number(w.gridH)||4)));
  w.gridX=Math.max(0,Math.min(12-w.gridW,Math.round(Number(w.gridX)||0)));
  w.gridY=Math.max(0,Math.round(Number(w.gridY)||0));
  // Terminal width is user-controlled and may span all 12 grid columns.
 });
 p.gridResolution=12;
}
function assignGridGeometry(item,widgets){
 const width=item.type==="terminal"?6:4,height=item.type==="terminal"?6:4;
 for(let y=0;y<4000;y++)for(let x=0;x<=12-width;x++)if(gridPlacementFree(widgets,item.id,x,y,width,height)){item.gridX=x;item.gridY=y;item.gridW=width;item.gridH=height;return;}
 item.gridX=0;item.gridY=4000;item.gridW=width;item.gridH=height;
}
function preserveGridGeometry(item,old,p){
 if(old?.folderId && item.type!=="folder")item.folderId=old.folderId;
 if(old&&Number.isFinite(Number(old.gridX))){item.gridX=old.gridX;item.gridY=old.gridY;item.gridW=old.gridW;item.gridH=old.gridH;}
 else if(p.gridLayoutEnabled)assignGridGeometry(item,p.widgets.filter(w=>!old||w.id!==old.id));
}
