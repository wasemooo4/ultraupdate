'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const {performance} = require('node:perf_hooks');
const source = fs.readFileSync(path.join(__dirname, '../core/widget-renderer-loader.js'), 'utf8');
const window = {};
const document = {createElement(){return {}},head:{appendChild(){}}};
vm.runInNewContext(source, {window, document, Promise, Set, WeakSet, Object, console});
const loader = window.UTWidgetRendererLoader;
// Preserve the original preorder, including gauge aliases and legacy folder child variants.
const nested = [{type:'terminal', widgets:[{type:'folder', children:[{type:'dropdown'}, {type:'temperatureDial'}]}]}, {type:'value'}];
assert.deepEqual(Array.from(loader.typesFor(nested)), ['terminal','folder','dropdown','gauge','value']);
// Protect against cyclic or shared references in imported backups and in-memory legacy widgets.
const folder={type:'folder',widgets:[]};
folder.widgets.push(folder, {type:'terminal'});
assert.deepEqual(Array.from(loader.typesFor([folder,folder])), ['folder','terminal']);
const shared={type:'button'};
assert.deepEqual(Array.from(loader.typesFor([{type:'value',items:[shared],children:[shared]}])), ['value','button']);
// Large project: time budget is intentionally generous, to avoid CI hardware sensitivity.
const many=Array.from({length:15000},(_,i)=>({type:i%3===0?'terminal':i%3===1?'dropdown':'donutGauge'}));
const started=performance.now();
const kinds=Array.from(loader.typesFor(many));
const elapsed=performance.now()-started;
assert.deepEqual(kinds,['terminal','dropdown','gauge']);
assert(elapsed<3000,`renderer type discovery unexpectedly slow: ${elapsed.toFixed(2)}ms`);
console.log('PASS: nested traversal, shared references, cycles, 15k widgets:',elapsed.toFixed(2)+'ms');
