
(()=>{
 const logo=document.querySelector('body>header .brand>.logo');
 const button=document.getElementById('projectLayoutBtn');
 if(!logo||!button)return;
 logo.tabIndex=0;logo.setAttribute('role','button');
 const syncLabel=()=>{const projectPage=!document.getElementById('projectGrid').hidden;
  logo.setAttribute('aria-label',projectPage?(document.getElementById('projectGrid').classList.contains('sort-mode')?'إنهاء ترتيب المشاريع':'ترتيب المشاريع'):'شعار ULTRA TECH');
  logo.title=projectPage?(document.getElementById('projectGrid').classList.contains('sort-mode')?'إنهاء ترتيب المشاريع':'ترتيب المشاريع'):'ULTRA TECH';
 };
 const activate=()=>{if(document.getElementById('projectGrid').hidden)return;button.click();setTimeout(syncLabel,0);};
 logo.addEventListener('click',activate);
 logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();activate();}});
 new MutationObserver(syncLabel).observe(document.getElementById('projectGrid'),{attributes:true,attributeFilter:['hidden']});
 syncLabel();
})();
