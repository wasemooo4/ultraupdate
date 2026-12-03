/* ULTRA TECH — isolated and testable tab state. No network access, no project schema changes. */
(function(root){
  'use strict';
  function findTab(project,id){
    return Array.isArray(project?.tabs)?project.tabs.find(t=>String(t.id)===String(id)):null;
  }
  function snapshotActive(project){
    if(!Array.isArray(project?.tabs)||!project.tabs.length)return null;
    const tab=findTab(project,project.activeTabId)||project.tabs[0];
    project.activeTabId=tab.id;
    tab.widgets=project.widgets||[];
    tab.layoutColumns=project.layoutColumns||3;
    tab.rowColumns=project.rowColumns||[];
    tab.rowHeights=project.rowHeights||[];
    tab.layoutScale=project.layoutScale||1;
    tab.gridLayoutEnabled=true;
    tab.gridResolution=project.gridResolution||12;
    return tab;
  }
  // Does not call snapshotActive: mandatory after deleting the active tab.
  function activateSaved(project,id){
    const tab=findTab(project,id)||project?.tabs?.[0];
    if(!tab)return null;
    project.activeTabId=tab.id;
    project.widgets=tab.widgets||[];
    project.layoutColumns=tab.layoutColumns||3;
    project.rowColumns=tab.rowColumns||[];
    project.rowHeights=tab.rowHeights||[];
    project.layoutScale=tab.layoutScale||1;
    project.gridLayoutEnabled=true;
    project.gridResolution=tab.gridResolution||6;
    return tab;
  }
  // Called only after snapshotActive. Return false rather than delete the final tab.
  function removeTab(project,id){
    if(!Array.isArray(project?.tabs)||project.tabs.length<=1)return false;
    const existing=findTab(project,id);
    if(!existing)return false;
    const wasActive=String(project.activeTabId)===String(existing.id);
    project.tabs=project.tabs.filter(t=>String(t.id)!==String(existing.id));
    if(wasActive)activateSaved(project,project.tabs[0].id);
    return true;
  }
  // Preserve up to five independently recoverable local snapshots before destructive tab changes.
  // Keep the original single-backup key compatible with earlier versions.
  function backupBeforeDelete(project,id){
    if(!project||!Array.isArray(project.tabs)||!root.localStorage)return false;
    const tab=findTab(project,id);
    if(!tab&&id!=='__all_tabs__')return false;
    try{
      const snapshot={timestamp:new Date().toISOString(),projectId:project.id,projectName:project.name,
        activeTabId:project.activeTabId,deletedTabId:id,tabs:project.tabs,
        widgets:project.widgets,layoutColumns:project.layoutColumns,
        rowColumns:project.rowColumns,rowHeights:project.rowHeights,
        layoutScale:project.layoutScale,gridResolution:project.gridResolution,
        tabsWidget:project.tabsWidget};
      const serialized=JSON.stringify(snapshot);
      const legacy='ultra_tab_delete_backup_v1_'+String(project.id);
      const historyKey='ultra_tab_delete_history_v2_'+String(project.id);
      // Check the new record before touching the previous history.
      const earlier=JSON.parse(root.localStorage.getItem(historyKey)||'[]');
      const history=Array.isArray(earlier)?earlier:[];
      history.unshift(snapshot);
      root.localStorage.setItem(historyKey,JSON.stringify(history.slice(0,5)));
      root.localStorage.setItem(legacy,serialized);
      return true;
    }catch(err){console.warn('ULTRA TECH tab recovery snapshot unavailable',err);return false;}
  }
  function listRecovery(projectId){
    try{
      const list=JSON.parse(root.localStorage.getItem('ultra_tab_delete_history_v2_'+String(projectId))||'[]');
      return Array.isArray(list)?list.map((x,i)=>({index:i,timestamp:x.timestamp,
        deletedTabId:x.deletedTabId,tabCount:Array.isArray(x.tabs)?x.tabs.length:0,
        widgetCount:Array.isArray(x.tabs)?x.tabs.reduce((n,t)=>n+(Array.isArray(t.widgets)?t.widgets.length:0),0):0})):[];
    }catch(_){return [];}
  }
  // Returns a detached snapshot; NEVER writes to the live project or server.
  function readRecovery(projectId,index){
    try{
      const list=JSON.parse(root.localStorage.getItem('ultra_tab_delete_history_v2_'+String(projectId))||'[]');
      if(!Array.isArray(list)||!Number.isInteger(index)||index<0||index>=list.length)return null;
      return JSON.parse(JSON.stringify(list[index]));
    }catch(_){return null;}
  }
  root.UTTabState=Object.freeze({findTab,snapshotActive,activateSaved,removeTab,backupBeforeDelete,listRecovery,readRecovery});
})(window);
