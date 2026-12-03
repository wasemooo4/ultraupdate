const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert');
const root=path.resolve(__dirname,'..');
const checks={"widgets/terminal/terminal-settings.js": "0427826e6959bb6e9bc63f836355a7853d71948c99d9f330a75c0b8be4878092", "widgets/flower/flower-settings.js": "cdc13070cb1a54c700167400a8e13bab09dcac88443775bb09928265ec3ca0f4", "widgets/inputs/inputs-settings.js": "9538fc460e0e1e7c9ceb20efb7200f64e393dbb9ef71c5110f6c4da3d079d85d", "widgets/gauge/gauge-settings.js": "50fd35bdf4ad57fe82b8256354f30c3b568de20bb3ad8a7f15b26126a20d1445", "widgets/system/system-save.js": "6bfa16b902f17ca4dc734c5d42fffad75ad4af66c342551318023e109d0621ad", "widgets/value/value-save.js": "a8b662257be1b9335e0db27d90577dd22b1b14a73c0b39e128e963996153b546", "widgets/button/button-save.js": "8bc52fafa1aa8722f60aac75747a2b880256dbc1a1f09798a6c08225708bb4b2", "widgets/numeric-input/numeric-input-save.js": "5df47651c511fd2c4b9782f1dbcacf6ab926603b52710fb6dfa1ac5ae7139e92", "widgets/text-input/text-input-save.js": "eaa158b2b605af9087f49d8d8b6527549fdbd8b3d7465332723f3969d761ed5a", "widgets/dropdown/dropdown-save.js": "5c36eb55e6c6afd900980f20b79d47d91164a1311b3bf0caeccd5b1bdd35c718", "widgets/terminal/terminal-save.js": "cc22b0fe82c08eb1a61a02ae5ea1df29a31a6ba633dd89279633ab4bc3a3bf4a", "widgets/gauge/gauge-save.js": "1a4a9c841dafd5085b1bc4f292e6cbc4aa77a67ce00ea7d61bea5194bd51b33d", "widgets/flower/flower-save.js": "42974c92ad62ea0ce18793837cd01c043bc2c231d5263333c2a1a98304986b15"};
for(const [file,digest] of Object.entries(checks)){
 const txt=fs.readFileSync(path.join(root,file));
 assert.strictEqual(crypto.createHash('sha256').update(txt).digest('hex'),digest,'source file changed: '+file);
}
const editor=fs.readFileSync(path.join(root,'core/runtime-sources/widget-editor-runtime.js'),'utf8');
for(const name of ['System','Value','Button','NumericInput','TextInput','Dropdown','Terminal','Gauge','Flower']){
 assert(editor.includes('utSave'+name+'Widget('),'missing save dispatch '+name);
}
for(const name of ['Terminal','Flower','Inputs','Gauge']){
 assert(editor.includes('utRestore'+name+'Settings('),'missing settings restore dispatch '+name);
}
const parts=JSON.parse(fs.readFileSync(path.join(root,'core/runtime-sources/runtime-parts.json'))).parts;
assert(parts.length>=36, 'previous runtime parts cannot disappear');
for(const mod of ['widgets/dropdown/dropdown-runtime-events.js','widgets/numericInput/numeric-events.js','widgets/textInput/text-send-events.js','widgets/folder/folder-resize-events.js','widgets/folder/folder-move-events.js'])assert(parts.includes(mod),'missing isolated event module '+mod);
for(const file of ['widgets/flower/flower-live-update.js','widgets/inputs/input-live-update.js','widgets/terminal/terminal-live-update.js','widgets/gauge/gauge-live-update.js','widgets/button/button-live-update.js']) assert(parts.includes(file),'missing live-update module '+file);
assert.strictEqual(Buffer.concat(parts.map(f=>fs.readFileSync(path.join(root,f)))).equals(fs.readFileSync(path.join(root,'core/scripts/legacy-02.js'))),true);
console.log('PASS: nine widget save modules, four settings modules, exact-order runtime bundle');
