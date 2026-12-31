"""Makes a publish show up at once. GitHub Pages lets browsers keep every file for ten minutes, so:
- each stylesheet and script link carries a mark of the file's content (site.css?v=1a2b3c4d): a changed file is a new address;
- each page carries the version of the whole build, and reloads itself once if version.txt on the server says something newer.
Used by gen.py and pixel.py as their last step."""
import hashlib, re
from pathlib import Path
CHECK = ('<script>fetch("version.txt",{cache:"no-store"}).then(r=>r.ok?r.text():"").then(v=>{v=v.trim();'
         'if(/^[0-9a-f]{8}$/.test(v)&&v!==document.documentElement.dataset.v&&performance.now()<5000&&sessionStorage.fresh!==v){sessionStorage.fresh=v;location.reload()}}).catch(()=>{})</script>')
mark = lambda b: hashlib.sha256(b.replace(b'\r\n', b'\n')).hexdigest()[:8]
def stamp(folder, names):
    folder = Path(folder); pages = {}
    for n in names:
        s = (folder / n).read_text(encoding='utf-8')
        s = re.sub(r'((?:href|src)="|url\(")((?:\.\./)?(?:css|js)/[\w.-]+\.(?:css|js))(?=")', lambda m: f'{m[1]}{m[2]}?v={mark((folder / m[2]).read_bytes())}', s)
        pages[n] = s
    v = mark('\n'.join(pages[n] for n in sorted(pages)).encode())
    for n, s in pages.items():
        assert s.count('<head>') == 1 and s.count('<html ') == 1, n
        s = s.replace('<html ', f'<html data-v="{v}" ', 1).replace('<head>', '<head>\n' + CHECK, 1)
        (folder / n).write_text(s, encoding='utf-8', newline='\n')
    (folder / 'version.txt').write_text(v + '\n', encoding='utf-8', newline='\n')
    return v
