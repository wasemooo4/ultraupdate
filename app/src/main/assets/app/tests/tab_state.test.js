const assert=require('assert');const fs=require('fs');const vm=require('vm');const path=require('path');
const data={};const ctx={window:{localStorage:{setItem(k,v){data[k]=v},getItem(k){return data[k]??null}}},Date};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../core/tab-state.js'),'utf8'),ctx);
const {snapshotActive,activateSaved,removeTab,backupBeforeDelete}=ctx.window.UTTabState;
function make(active='tab2'){
 const tabs=[{id:'tab1',widgets:[{id:'a'},{id:'b'}],gridResolution:6,layoutColumns:4},
             {id:'tab2',widgets:[{id:'c'}],gridResolution:8,layoutColumns:3},
             {id:'tab3',widgets:[{id:'d'}],gridResolution:6,layoutColumns:2}];
 return {id:'test-project',name:'Test',tabs,activeTabId:active,
         widgets:tabs.find(t=>t.id===active).widgets,gridResolution:8,layoutColumns:3};
}
// Reproduces old Tab1 loss: deleting active tab2 previously copied c into tab1.
{
 const p=make();snapshotActive(p);assert(backupBeforeDelete(p,'tab2'));
 assert(removeTab(p,'tab2'));snapshotActive(p);
 assert.deepStrictEqual(p.tabs.map(t=>t.id),['tab1','tab3']);
 assert.deepStrictEqual(p.tabs[0].widgets.map(w=>w.id),['a','b']);
 assert.deepStrictEqual(p.widgets.map(w=>w.id),['a','b']);
 assert.equal(p.activeTabId,'tab1');
 assert(data['ultra_tab_delete_backup_v1_test-project'].includes('tab2'));
}
// Deleting a nonactive tab never modifies the active widget list.
{
 const p=make();snapshotActive(p);assert(removeTab(p,'tab1'));
 assert.deepStrictEqual(p.widgets.map(w=>w.id),['c']);
 assert.deepStrictEqual(p.tabs.find(t=>t.id==='tab3').widgets.map(w=>w.id),['d']);
}
// Repeated switching and saving does not transfer content between tabs.
{
 const p=make('tab1');snapshotActive(p);activateSaved(p,'tab2');
 p.widgets.push({id:'new'});snapshotActive(p);
 activateSaved(p,'tab1');snapshotActive(p);
 assert.deepStrictEqual(p.widgets.map(w=>w.id),['a','b']);
 assert.deepStrictEqual(p.tabs.find(t=>t.id==='tab2').widgets.map(w=>w.id),['c','new']);
}
// Single last tab cannot be deleted.
{
 const p=make('tab1');p.tabs=p.tabs.slice(0,1);assert.strictEqual(removeTab(p,'tab1'),false);
 assert.strictEqual(p.tabs.length,1);
}
console.log('Tab state regression tests: 4 passed');
// Recovery history retains multiple destructive actions and never mutates live tabs.
{
 const p=make('tab1');
 for(let i=0;i<7;i++){
  assert(backupBeforeDelete(p,'__all_tabs__'));
  p.tabs[0].widgets.push({id:'extra-'+i});
 }
 const entries=ctx.window.UTTabState.listRecovery('test-project');
 assert.equal(entries.length,5);
 const snapshot=ctx.window.UTTabState.readRecovery('test-project',0);
 assert.equal(snapshot.deletedTabId,'__all_tabs__');
 assert.equal(snapshot.tabs[0].widgets.length,8);
 snapshot.tabs[0].widgets.length=0;
 assert.equal(p.tabs[0].widgets.length,9);
 assert.equal(ctx.window.UTTabState.readRecovery('test-project',200),null);
 console.log('Tab recovery history: 5 retained, detached snapshots and full-widget deletion protected');
}
