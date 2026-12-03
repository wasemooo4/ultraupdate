/* V13: keep the original project submit button in the non-scrolling footer.
   The relay-editor-folds module previously moved that same button next to projectName. */
(function(){
  function init(){
    const dialog=document.getElementById('projectEditor');
    const form=document.getElementById('projectForm');
    if(!dialog||!form)return;
    const actions=Array.from(form.children).find(el=>el.classList.contains('form-actions'));
    if(!actions)return;
    let scroller=document.getElementById('utProjectFormScroll');
    if(!scroller){
      scroller=document.createElement('div');
      scroller.id='utProjectFormScroll';
      for(const child of Array.from(form.children)){
        if(child!==actions)scroller.appendChild(child);
      }
      form.insertBefore(scroller,actions);
    }
    // Move, never clone, the existing submit control so its form behavior is unchanged.
    function restoreSaveButton(){
      const save=Array.from(form.querySelectorAll('button[type="submit"]'))
        .find(button=>button.textContent.trim().includes('حفظ المشروع') || button.textContent.trim().includes('جارٍ حفظ المشروع'));
      if(save && save.parentElement!==actions)actions.appendChild(save);
    }
    restoreSaveButton();
    // Some other feature scripts may re-parent the button after initialization.
    // Observe only structural mutations; moving to actions is idempotent.
    new MutationObserver(restoreSaveButton).observe(form,{childList:true,subtree:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
