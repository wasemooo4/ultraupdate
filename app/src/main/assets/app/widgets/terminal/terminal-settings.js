function utRestoreTerminalSettings(w,type){
if(type==="terminal"){const theme=["black","ultra","ocean","graphite"].includes(w.terminalTheme)?w.terminalTheme:"black";document.querySelector(`input[name="utTerminalTheme"][value="${theme}"]`).checked=true;document.getElementById('utTerminalOpaque').checked=w.terminalOpaque===true;}
}
