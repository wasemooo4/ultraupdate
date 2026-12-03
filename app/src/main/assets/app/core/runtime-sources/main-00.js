

// Common design permission check shared across the UI and the backend bridge.
// Shared "view" means live controls allowed, never project layout editing.
function permissionOf(id){return projects?.find(p=>String(p.id)===String(id))?.utAccess||'owner';}
const API_ROOT=location.origin+"/";
function tokenFromWidget(w){
 if(w?.token)return String(w.token).trim();
 for(const candidate of [w?.url,w?.statusUrl]){
  if(!candidate)continue;
  try{const u=new URL(candidate);if(["ultratech-iot.com","new.ultratech-iot.com"].includes(u.hostname.toLowerCase())){const m=u.pathname.match(/^\/([^/]+)\/(?:get\/V\d+|isHardwareConnected)\/?$/);if(m)return decodeURIComponent(m[1]);}}catch(e){}
 }
 return "";
}
function extractVirtualNumber(w){for(const candidate of [w?.url,w?.valueUrl]){if(!candidate)continue;try{const u=new URL(candidate);const m=u.pathname.match(/\/get\/V(\d+)\/?$/);if(m)return Number(m[1]);}catch(e){}}return 23;}

// Multi-value project cards: legacy first value is retained in its original fields.
// Harmonized swatches for the existing native color inputs; supports custom picker and HEX input.
