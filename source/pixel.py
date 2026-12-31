"""Builds pixel-world/ : the home page of the pixel-world-hero branch, on its own link beside the main site.
Run from the repo root on main after changing that branch, and after every run of gen.py: python source/pixel.py
Only the page, its stylesheet and the hero script are copied; pictures, fonts and the other pages are shared with the main site."""
import re, subprocess
from pathlib import Path
BRANCH = 'pixel-world-hero'
show = lambda f: subprocess.run(['git', 'show', f'{BRANCH}:{f}'], check=True, capture_output=True).stdout.decode('utf-8').replace('\r\n', '\n')
OWN = ('css/site.css', 'js/hero.js', 'index.html')
out = Path('pixel-world')
def up(m):
    url = m[2]
    return m[0] if url.startswith(OWN) or re.match(r'(#|/|[a-z]+:|\d+$|$)', url) else f'{m[1]}="../{url}"'
page = re.sub(r'\b(href|src|poster|data-s)="([^"]*)"', up, show('index.html'))
page = page.replace('<head>', '<head>\n<meta name="robots" content="noindex">', 1)  # the main link is the one for search engines
assert '@import url("css/' in page
page = page.replace('@import url("css/', '@import url("../css/')
assert 'srcset=' not in page
for f, s in {'index.html': page, 'css/site.css': show('css/site.css'), 'js/hero.js': show('js/hero.js')}.items():
    p = out / f; p.parent.mkdir(parents=True, exist_ok=True); p.write_text(s, encoding='utf-8', newline='\n')
from stamp import stamp
print('pixel-world/ built, version', stamp(out, ['index.html']))
