function utFolderProject(){return projects.find(p=>String(p.id)===String(activeProjectId));}
// Folder geometry is independent of the main project grid. Never change gridW/gridH on entry.
function utFolderRectangle(w,x=Number(w.folderGridX),y=Number(w.folderGridY),width=Number(w.gridW)||4,height=Number(w.gridH)||4){
 return {x,y,width:Math.max(1,Math.min(12,width)),height:Math.max(2,Math.min(40,height))};
}
function utFolderFits(project,folderId,id,rect){
 if(!Number.isFinite(rect.x)||!Number.isFinite(rect.y)||rect.x<0||rect.y<0||rect.x+rect.width>12||rect.height<2||rect.y+rect.height>4000)return false;
 return !(project.widgets||[]).some(other=>{
  if(String(other.id)===String(id)||String(other.folderId)!==String(folderId))return false;
  const b=utFolderRectangle(other);
  return Number.isFinite(b.x)&&Number.isFinite(b.y)&&rect.x<b.x+b.width&&rect.x+rect.width>b.x&&rect.y<b.y+b.height&&rect.y+rect.height>b.y;
 });
}
function utFolderPlace(project,folderId,w,preferredX,preferredY){
 const width=Math.max(1,Math.min(12,Number(w.gridW)||4)),height=Math.max(2,Math.min(40,Number(w.gridH)||4));
 const x0=Math.max(0,Math.min(12-width,Number(preferredX)||0));
 const y0=Math.max(0,Number(preferredY)||0);
 for(let radius=0;radius<4000;radius++){
  const y=Math.max(0,y0+radius);
  for(let x=0;x<=12-width;x++){
   const proposed={x,y,width,height};
   if(utFolderFits(project,folderId,w.id,proposed))return {x,y};
  }
 }
 return {x:x0,y:y0};
}
function utFolderMemberPlacement(project,folderId,member){
 const r=utFolderRectangle(member);
 if(!utFolderFits(project,folderId,member.id,r)){
  const candidate=utFolderPlace(project,folderId,member,Number(member.gridX)||0,Number(member.gridY)||0);
  member.folderGridX=candidate.x;member.folderGridY=candidate.y;
 }
 return utFolderRectangle(member);
}
