from pathlib import Path
from hashlib import sha256
import re
root=Path(__file__).resolve().parents[1]
orig=(root/'core/project-clone-dialog.js').read_text('utf-8')
clone=(root/'core/lazy/clone-dialog-feature.js').read_text('utf-8')
assert clone==orig,'Lazy clone module must be a byte-exact copy of original source'
h=(root/'index.html').read_text('utf-8')
refs=re.findall(r'<script src="([^"]+)"></script>',h)
assert len(refs)==33,len(refs)
for src in refs:
 p=src.split('?')[0].removeprefix('./')
 assert (root/p).is_file(),p
 assert sha256((root/p).read_bytes()).hexdigest()[:12]==src.rsplit('=',1)[-1],src
assert 'core/project-clone-dialog.js?v=' not in h
assert 'core/lazy/clone-dialog-loader.js' in h
print('PASS: byte-exact clone feature module; 33 references and hashes verified')
