/* ULTRA TECH automation widget editor routing.
   Shared permission checks, tab state and project persistence remain in core. */
(function(global){
  'use strict';
  var handlers=Object.create(null);
  var defaults={
    inputAutomation: function(w){return global.utInputAutomationOpen(w.id);},
    gpioDefinition: function(w){return global.utGPIOOpenWidget(w.id);},
    aiAutomation: function(w){return global.utAIOpenDialog(w.id);},
    advancedAutomation: function(){return global.utAdvancedOpenEditor?.();},
    relayAutomation: function(w){return global.utRelayOpenDialog(w.id);},
    automation: function(){return global.utAutomationOpenDialog();}
  };
  Object.keys(defaults).forEach(function(type){handlers[type]=defaults[type];});
  global.UTAutomationEditors=Object.freeze({
    has: function(type){return Object.prototype.hasOwnProperty.call(handlers,type);},
    open: function(widget){
      if(!widget||!Object.prototype.hasOwnProperty.call(handlers,widget.type))return false;
      handlers[widget.type](widget);
      return true;
    },
    register: function(type,handler){
      if(!Object.prototype.hasOwnProperty.call(defaults,type)||typeof handler!=='function')throw new TypeError('Invalid automation editor');
      handlers[type]=handler;
    }
  });
})(window);
