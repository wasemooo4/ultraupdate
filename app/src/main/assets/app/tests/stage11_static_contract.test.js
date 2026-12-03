const assert=require('assert'),fs=require('fs'),path=require('path');const app=path.resolve(__dirname,'..');
const runtime=fs.readFileSync(path.join(app,'core/scripts/legacy-02.js'),'utf8');
const tab=fs.readFileSync(path.join(app,'core/tab-state.js'),'utf8');
assert(runtime.includes('UTWidgetRendererLoader.ensure(types).then('));
assert(runtime.includes("String(current?.activeTabId||'')===requestedTab"));
assert(tab.includes('if(wasActive)activateSaved(project,project.tabs[0].id)'));
console.log('PASS per-tab type loader stale-load guards and tab state');
