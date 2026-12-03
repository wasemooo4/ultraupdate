const assert=require('node:assert/strict');
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.resolve(__dirname,'..');
const names=['folder','gpioDefinition','inputAutomation','aiAutomation','advancedAutomation','relayAutomation','automation','system','ota','whatsapp','telegram','button','numericInput','dropdown','textInput','gauge','flower','terminal','value'];
const original={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'widgets/renderer-bundle.js'),'utf8'),original);
const separated={window:{}};
for(const name of names){const file=path.join(root,'widgets',name,name+'-renderer.js');vm.runInNewContext(fs.readFileSync(file,'utf8'),separated);}
for(const name of names){const a=original.window.UTWidgetRenderers[name],b=separated.window.UTWidgetRenderers[name];
 assert.equal(typeof a,'function',name);assert.equal(typeof b,'function',name);
 assert.equal(a.toString(),b.toString(),'renderer markup changed for '+name);
}
assert.equal(Object.keys(separated.window.UTWidgetRenderers).length,names.length);
console.log('PASS: 19 split renderers exactly match original renderer bundle');
