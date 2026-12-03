#!/usr/bin/env python3
"""Offline pre-release checks; no server writes or external requests."""
from pathlib import Path
import subprocess,sys,hashlib
APP=Path(__file__).resolve().parents[1]
def run(cmd):
 print('RUN',' '.join(str(x) for x in cmd),flush=True)
 subprocess.run([str(x) for x in cmd],cwd=APP,check=True,timeout=90)
for f in sorted(APP.rglob('*.js')):
 if '/vendor/' not in str(f):subprocess.run(['node','--check',str(f)],check=True,stdout=subprocess.DEVNULL)
print('JavaScript syntax checks passed',len(list(APP.rglob('*.js'))))
run(['python3','build_runtime.py','--check'])
run(['node','tests/automation_registry.test.js'])
run(['node','tests/widget_settings_modules.test.js'])
run(['node','tests/folder_resize_regression.test.js'])
run(['node','tests/widget_live_update.test.js'])
run(['node','tests/widget_hydration_regression.test.js'])
for test in ['tab_state.test.js','widget_renderer_loader.test.js','renderer_large_projects.test.js','renderer_real_modules.test.js','terminal_bidi.test.js','lazy_modules.test.js','feature_lazy.test.js','clone_lazy.test.js']:
 run(['node','tests/'+test])
run(['python3','tests/backend_revision_conflict.py'])
run(['python3','tests/verify_asset_links.py'])
run(['python3','tests/browser_inline_full_shell.py'])
print('OFFLINE RELEASE GATE PASS: no live devices, API or production writes tested')
