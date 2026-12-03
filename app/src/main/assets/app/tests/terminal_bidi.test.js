'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../widgets/terminal/terminal-runtime.js'),'utf8');
const context=vm.createContext({esc:s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),Map,Set,Date,JSON,String});
vm.runInContext(source,context);
const tests=[
 ['✅ تم ضبط تيار شحن الألواح: 30A','rtl', '<bdi dir="ltr" class="ut-terminal-ltr">30A</bdi>'],
 ['نطاق التيار: (0-185)','rtl','<bdi dir="ltr" class="ut-terminal-ltr">(0-185)</bdi>'],
 ['Battery Voltage: 52.4 V','ltr','<bdi dir="ltr" class="ut-terminal-ltr">52.4 V</bdi>'],
 ['القيمة (1.5-2.7)','rtl','<bdi dir="ltr" class="ut-terminal-ltr">(1.5-2.7)</bdi>'],
];
for(const [text,dir,fragment] of tests){
 assert.equal(context.utTerminalLineDir(text),dir);
 assert.ok(context.utTerminalBidiHtml(text).includes(fragment),text);
}
const html=context.terminalLinesHtml({terminalText:'✅ تم ضبط تيار شحن الألواح: 30A\nنطاق التيار: (0-185)\n',terminalLines:[]});
assert.ok(html.includes('dir="rtl"'));assert.ok(html.includes('(0-185)'));
console.log('Terminal bidi regression tests:',tests.length+1,'passed');
