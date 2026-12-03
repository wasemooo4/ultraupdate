function terminalPayloadText(data){
 if(data===null||data===undefined)return null;
 const itemText=item=>{
  if(item===null||item===undefined)return "";
  if(typeof item==="string")return item;
  if(typeof item==="number"||typeof item==="boolean")return String(item);
  if(typeof item==="object"){
   for(const key of ["text","message","value","data","content","line"])if(key in item&&item[key]!==null&&item[key]!==undefined)return itemText(item[key]);
   return JSON.stringify(item);
  }
  return String(item);
 };
 // Terminal endpoints may return an array of fragments, not a single value.
 // Join without adding separators because the server already supplies CR/LF fragments.
 if(Array.isArray(data))return data.map(itemText).join("");
 if(typeof data==="object"){
  for(const key of ["messages","logs","lines","history","data","result","value"])if(key in data){const value=data[key];if(Array.isArray(value))return value.map(itemText).join("");if(typeof value==="string")return value;}
  return itemText(data);
 }
 return String(data);
}
function utBoundTerminal(text){return String(text??'');}
// Live Terminal messages can precede the HTTP project/design snapshot.
// Cache the authoritative screen by project and pin, independent of widget instances.
const utTerminalScreensByPin=new Map();
function utTerminalScreenKey(projectId,pin){return String(projectId)+'|'+String(pin).toUpperCase();}
function utApplyTerminalMessage(m){
 const key=utTerminalScreenKey(m.project_id,m.pin);
 const old=utTerminalScreensByPin.get(key)||'';
 const screen=m.op==='clear'?'':m.op==='set'?String(m.text||''):old+String(m.text||'');
 // Retain the last 30 non-synthetic lines, preserving all actual text/newlines.
 const lines=screen.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g)||[];
 if(lines.length&&lines[lines.length-1]==='')lines.pop();
 const result=lines.slice(-30).join('');
 utTerminalScreensByPin.set(key,result);
 return result;
}
function utRestoreTerminalScreens(project){
 if(!project)return;
 const projectId=project.serverId||project.id;
 const seen=new Set();
 for(const w of [...(project.widgets||[]),...(project.tabs||[]).flatMap(t=>t.widgets||[])]){
  if(!w||seen.has(w)||w.type!=='terminal'||w.dataSource==='other')continue;
  seen.add(w);
  const key=utTerminalScreenKey(projectId,'V'+String(w.virtualNumber));
  if(!utTerminalScreensByPin.has(key))continue;
  w.terminalText=utTerminalScreensByPin.get(key);
  w.lastRemoteValue=w.terminalText;
 }
}
// Direction is based on the first *strong* letter (ignores emoji, digits, spaces).
// Do not modify the original serial/virtual-pin message; direction applies to HTML only.
function utTerminalLineDir(text){
 const first=String(text??'').match(/[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]|[A-Za-z]/);
 return first && /[\u0621-\u064A\u066E-\u06D3\u06FA-\u06FF]/.test(first[0])?'rtl':'ltr';
}
// Preserve the original message bytes. Only isolate LTR runs for correct bidi rendering.
function utTerminalBidiHtml(text){
 const value=String(text??'');
 // Keep numeric ranges (including their parentheses) in ONE LTR isolate.
 // Splitting "(0-185)" into "0" and "-185" causes bidi to render it as "(1850-)".
 const ltrRun=/(?:\(\s*[+-]?\d+(?:[.,]\d+)?\s*[-–—]\s*[+-]?\d+(?:[.,]\d+)?\s*\)|[+-]?\d+(?:[.,]\d+)?\s*[-–—]\s*[+-]?\d+(?:[.,]\d+)?)(?:[ \t]*[A-Za-z°%][A-Za-z0-9_./°%+-]*)?|[+-]?\d+(?:[.,]\d+)?(?:[ \t]*[A-Za-z°%][A-Za-z0-9_./°%+-]*)?|[A-Za-z][A-Za-z0-9_./:+%-]*/g;
 let last=0, html='', match;
 while((match=ltrRun.exec(value))!==null){
  html+=esc(value.slice(last,match.index));
  html+='<bdi dir="ltr" class="ut-terminal-ltr">'+esc(match[0])+'</bdi>';
  last=match.index+match[0].length;
 }
 return html+esc(value.slice(last));
}
function terminalLinesHtml(w){
 const remote=utBoundTerminal(String(w.terminalText??""));
 const sent=(Array.isArray(w.terminalLines)?w.terminalLines:[]).filter(line=>line&&line.kind==="sent");
 const received=remote?remote.split(/\r\n|\n|\r/):[];
 if(received.length&&received[received.length-1]==='')received.pop();
 const lines=[...received.map(text=>({text,kind:'received'})),...sent].flatMap(line=>String(line.text??'').split(/\r\n|\n|\r/).map(text=>({text,kind:line.kind}))).slice(-30);
 if(!lines.length)return '<div class="terminal-empty">Terminal ready</div>';
 return lines.map(line=>`<div class="terminal-line ${line.kind==='sent'?'sent':'received'}" dir="${utTerminalLineDir(line.text)}">${utTerminalBidiHtml(line.text)}</div>`).join('');
}
function refreshTerminalScreen(w){const screen=document.querySelector(`[data-terminal-screen="${CSS.escape(w.id)}"]`);if(!screen)return;const nextHtml=terminalLinesHtml(w);if(screen.innerHTML!==nextHtml){const wasAtBottom=screen.scrollHeight-screen.scrollTop-screen.clientHeight<24;screen.innerHTML=nextHtml;if(wasAtBottom)screen.scrollTop=screen.scrollHeight;}}
function appendTerminalLine(w,text,kind="received"){w.terminalLines=Array.isArray(w.terminalLines)?w.terminalLines:[];w.terminalLines.push({text:String(text),kind,at:Date.now()});refreshTerminalScreen(w);save();}

