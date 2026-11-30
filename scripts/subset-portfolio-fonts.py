"""Optional build-time font maintenance tool: pip install 'fonttools[woff]' in an isolated venv.
Retains printable ASCII, Latin-1 accents actually used in public source, and common punctuation.
Original OFL assets remain in app/fonts; no runtime Python dependency.
"""
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
root=Path(__file__).resolve().parents[1]
source=''.join(p.read_text(errors='ignore') for p in (root/'app').rglob('*') if p.suffix in ('.tsx','.ts','.json','.css'))
chars=set(range(32,127))|set(map(ord,source))|set(map(ord,'‘’“”–—… ·©®™€£±×÷←→↑↓≤≥≠'))
for name in ('inter','jetbrains-mono','manrope'):
    font=TTFont(root/'app/fonts'/f'{name}.woff2')
    original=set(font.getBestCmap())
    opts=subset.Options()
    opts.layout_features=['*']
    opts.name_IDs=['*']
    opts.name_languages=['*']
    opts.notdef_glyph=True
    opts.notdef_outline=True
    sub=subset.Subsetter(options=opts)
    sub.populate(unicodes=chars)
    sub.subset(font)
    assert not ((original-set(font.getBestCmap())) & chars), name
    font.flavor='woff2'
    out=root/'app/fonts'/f'{name}-core.woff2'
    font.save(out)
    print(name, out.stat().st_size, 'bytes; retained all supported source glyphs')
