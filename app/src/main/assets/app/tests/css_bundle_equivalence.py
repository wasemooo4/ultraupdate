#!/usr/bin/env python3
"""Verify all 24 original CSS sources retain their CSS rule order in the optimized bundle."""
from pathlib import Path
import tinycss2
app=Path(__file__).resolve().parents[1]
original=[app/f'core/styles-bundles/ultra-styles-{i:02}.css' for i in range(24)]
bundle=app/'core/styles-bundles/ultra-styles-all.css'
def clean(path):
 return tinycss2.parse_stylesheet(path.read_text(encoding='utf-8'),skip_comments=True,skip_whitespace=True)
old=[rule for path in original for rule in clean(path)]
new=clean(bundle)
assert not any(item.type=='error' for item in old+new),'CSS parse errors'
assert len(old)==len(new),(len(old),len(new))
for i,(a,b) in enumerate(zip(old,new)):
 assert tinycss2.serialize([a])==tinycss2.serialize([b]),f'Rule {i} differs'
print(f'PASS: all {len(old)} CSS rules retain order and content')
