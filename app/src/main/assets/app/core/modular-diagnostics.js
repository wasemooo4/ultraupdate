/* ULTRA TECH modular boot diagnostics. Read-only; no project writes or network calls. */
(function(root){'use strict';
 const names=['terminal','dropdown','button','gauge','flower','ota','numericInput','textInput','folder','value'];
 const supported=()=>names.filter(name=>typeof root.UTWidgetRenderers?.[name]==='function');
 const report=()=>Object.freeze({renderers:supported(),tabs:!!root.UTTabState,loadedAt:Date.now()});
 root.UTModularDiagnostics=Object.freeze({report});
})(window);
