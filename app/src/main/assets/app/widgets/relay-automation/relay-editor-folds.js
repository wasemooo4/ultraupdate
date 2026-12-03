
(function(){
  const form=document.getElementById('utRelayForm');
  if(form){
    Array.from(form.children).filter(el=>el.tagName==='SECTION').forEach(section=>{
      const heading=section.querySelector(':scope > h4');
      if(!heading)return;
      const fold=document.createElement('details');
      fold.className='ut-relay-fold';
      const summary=document.createElement('summary');
      summary.textContent=heading.textContent.trim();
      const body=document.createElement('div');
      body.className='ut-relay-fold-body';
      section.parentNode.insertBefore(fold,section);
      fold.append(summary,body);
      heading.remove();
      body.append(section);
    });
    // New and edited rules start with all sections collapsed.
    const closeAll=()=>form.querySelectorAll(':scope > details.ut-relay-fold').forEach(d=>d.open=false);
    document.getElementById('utRelayNew')?.addEventListener('click',closeAll);
    document.getElementById('utRelayRules')?.addEventListener('click',event=>{
      if(event.target.closest('button'))queueMicrotask(closeAll);
    });
  }
  const name=document.getElementById('projectName');
  const save=document.querySelector('#projectForm .form-actions button[type="submit"]');
  if(name&&save){
    const row=document.createElement('div');
    row.className='ut-project-name-save';
    name.parentNode.insertBefore(row,name);
    row.append(name,save);
  }
})();
