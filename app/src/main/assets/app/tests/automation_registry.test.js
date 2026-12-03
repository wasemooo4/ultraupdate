const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('widgets/automation/automation-editor-registry.js','utf8');
const called=[]; const window={
 utInputAutomationOpen:id=>called.push(['inputAutomation',id]),
 utGPIOOpenWidget:id=>called.push(['gpioDefinition',id]),
 utAIOpenDialog:id=>called.push(['aiAutomation',id]),
 utAdvancedOpenEditor:()=>called.push(['advancedAutomation']),
 utRelayOpenDialog:id=>called.push(['relayAutomation',id]),
 utAutomationOpenDialog:()=>called.push(['automation'])
};
vm.runInNewContext(code,{window});
const api=window.UTAutomationEditors;
assert(!api.open({type:'terminal',id:'A'}));
for(const type of ['inputAutomation','gpioDefinition','aiAutomation','advancedAutomation','relayAutomation','automation']){
 assert(api.has(type));assert(api.open({type,id:'test'}));
}
assert.deepStrictEqual(called.map(c=>c[0]),['inputAutomation','gpioDefinition','aiAutomation','advancedAutomation','relayAutomation','automation']);
let value=0;api.register('relayAutomation',()=>value++);assert(api.open({type:'relayAutomation'}));assert.equal(value,1);
assert.throws(()=>api.register('terminal',()=>{}),/Invalid automation editor/);
assert.throws(()=>api.register('automation','invalid'),/Invalid automation editor/);
console.log('PASS automation editor registry, 6 handlers, unknown type fallback');
