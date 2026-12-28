"""Renders link-preview (Open Graph) images and PNG icons with headless Chrome.

Run: python3 scripts/generate-og.py      (needs Google Chrome; standard library only)

Writes:
  public/og/default.png          1200x630, used by every non-project page
  public/og/<slug>.png           1200x630, one per project (title, tagline, cover art)
  public/favicon-48.png          48x48 browser-tab icon (Sadat's portrait in a circle, transparent corners)
  public/favicon-96.png          96x96 same, for high-resolution screens
  public/apple-touch-icon.png    180x180 iPhone home-screen icon (square; iOS rounds the corners)

Icons (and the header logo, public/images/avatar.webp) are cropped from assets/avatar-source.jpg;
adjust HEADER_CROP / FACE_CROP if that photo changes. Only icons: python3 scripts/generate-og.py --icons

Project data is read from src/content/projects.ts with a small regex parser, so re-run this
after adding or renaming a project.
"""
import html, os, re, shutil, subprocess, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
PUBLIC = os.path.join(ROOT, 'public')
CHROME_CANDIDATES = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    shutil.which('google-chrome') or '',
    shutil.which('chromium') or '',
]
CHROME = next((c for c in CHROME_CANDIDATES if c and os.path.exists(c)), None)

AVATAR = os.path.join(ROOT, 'assets', 'avatar-source.jpg')
AVATAR_IMG = os.path.join(ROOT, 'public', 'images', 'avatar.webp')  # header logo, reused as the badge on preview images
AVATAR_SIZE = (1500, 2000)  # source pixels (width, height)
# x, y, side of square crops in source pixels. Change these if the photo changes.
HEADER_CROP = (482, 972, 360)  # header logo: the face fills the circle
FACE_CROP = (497, 990, 330)  # tab icons: tighter still, so the face reads at 16-32px

FONTS = f'''
@font-face {{ font-family: Inter; font-weight: 100 900;
  src: url(file://{ROOT}/node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2) format('woff2'); }}
@font-face {{ font-family: Mono; font-weight: 100 800;
  src: url(file://{ROOT}/node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2) format('woff2'); }}
'''

BASE_CSS = FONTS + '''
* { margin: 0; box-sizing: border-box; }
html, body { width: 1200px; height: 630px; overflow: hidden; }
body { background: #09090b; color: #fafafa; font-family: Inter, sans-serif; position: relative; -webkit-font-smoothing: antialiased; }
.dots { position: absolute; inset: 0; background-image: radial-gradient(#27272a 1.3px, transparent 1.3px); background-size: 24px 24px; opacity: .8;
        mask-image: radial-gradient(ellipse at 30% 30%, black 20%, transparent 75%); }
.glow { position: absolute; width: 900px; height: 600px; left: -200px; top: -320px; border-radius: 50%;
        /* eased (scrim-curve) falloff, matching the site's glow */
        background: radial-gradient(closest-side, rgba(52,211,153,.28) 0%, rgba(52,211,153,.207) 19%, rgba(52,211,153,.151) 34%,
          rgba(52,211,153,.107) 47%, rgba(52,211,153,.078) 56.5%, rgba(52,211,153,.054) 65%, rgba(52,211,153,.035) 73%,
          rgba(52,211,153,.021) 80.2%, rgba(52,211,153,.012) 86.1%, rgba(52,211,153,.006) 91%, rgba(52,211,153,.002) 95.2%, transparent 100%); }
.eyebrow { font-size: 26px; font-weight: 500; color: #34d399; }
.foot { position: absolute; left: 80px; bottom: 64px; display: flex; align-items: center; gap: 18px; font-size: 24px; color: #a1a1aa; }
.mark { width: 52px; height: 52px; border-radius: 50%; object-fit: cover; box-shadow: 0 0 0 2px #24282a; }
'''


def page(body: str, css: str = '') -> str:
    return f'<!doctype html><html><head><meta charset="utf-8"><style>{BASE_CSS}{css}</style></head><body>{body}</body></html>'


def default_og(name: str, role: str, headline: str) -> str:
    return page(f'''
<div class="glow"></div>
<div style="position:absolute;left:80px;top:96px;right:80px">
  <p class="eyebrow">{html.escape(role)} · Windsor, ON</p>
  <h1 style="font-size:112px;font-weight:600;letter-spacing:-.04em;line-height:1;margin-top:28px">{html.escape(name)}</h1>
  <p style="font-size:34px;line-height:1.4;color:#a1a1aa;margin-top:32px;max-width:900px">{html.escape(headline)}</p>
</div>
<div class="foot"><img class="mark" src="file://{AVATAR_IMG}" alt="">Projects · Experience · Contact</div>
''')


def project_og(title: str, tagline: str, kind: str, cover: str, name: str) -> str:
    return page(f'''
<div class="glow"></div>
<div style="position:absolute;left:80px;top:88px;width:520px">
  <p class="eyebrow">{html.escape(kind)} project</p>
  <h1 style="font-size:72px;font-weight:600;letter-spacing:-.035em;line-height:1.02;margin-top:26px">{html.escape(title)}</h1>
  <p style="font-size:28px;line-height:1.45;color:#a1a1aa;margin-top:26px">{html.escape(tagline)}</p>
</div>
<img src="file://{cover}" style="position:absolute;left:650px;top:120px;width:640px;border-radius:20px;border:1.5px solid #27272a;
     box-shadow:0 30px 80px rgba(0,0,0,.6)">
<div class="foot"><img class="mark" src="file://{AVATAR_IMG}" alt="">{html.escape(name)}</div>
''')


def icon(size: int, circle: bool, crop=None) -> str:
    """A square crop of the portrait scaled to `size`; a circle on a transparent background, or a full square."""
    x, y, side = crop or FACE_CROP
    scale = size / side
    bw, bh = AVATAR_SIZE[0] * scale, AVATAR_SIZE[1] * scale
    radius = '50%' if circle else '0'
    return f'''<!doctype html><html><head><meta charset="utf-8"><style>
* {{ margin:0 }} html, body {{ width:{size}px; height:{size}px; overflow:hidden; background:transparent; }}
div {{ width:{size}px; height:{size}px; border-radius:{radius}; background:url(file://{AVATAR}) no-repeat;
      background-size:{bw:.2f}px {bh:.2f}px; background-position:{-x * scale:.2f}px {-y * scale:.2f}px; }}
</style></head><body><div></div></body></html>'''


def render(markup: str, out: str, width: int, height: int, transparent: bool = False):
    with tempfile.NamedTemporaryFile('w', suffix='.html', delete=False) as f:
        f.write(markup)
        src = f.name
    try:
        subprocess.run(
            [CHROME, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
             '--allow-file-access-from-files', f'--window-size={width},{height}', '--virtual-time-budget=2000',
             *(['--default-background-color=00000000'] if transparent else []),
             f'--screenshot={out}', f'file://{src}'],
            check=True, capture_output=True, timeout=60,
        )
    finally:
        os.unlink(src)
    print('wrote', os.path.relpath(out, ROOT), f'({os.path.getsize(out) // 1024} KB)')


def read_content():
    site = open(os.path.join(ROOT, 'src/content/site.ts')).read()
    field = lambda src, key: re.search(rf"\b{key}:\s*'((?:[^'\\]|\\.)*)'", src).group(1).replace("\\'", "'")
    projects_src = open(os.path.join(ROOT, 'src/content/projects.ts')).read()
    projects = []
    for block in re.split(r'\n  \{\n', projects_src)[1:]:
        projects.append({
            'slug': field(block, 'slug'), 'title': field(block, 'title'), 'type': field(block, 'type'),
            'tagline': field(block, 'tagline'), 'src': field(block, 'src'),
        })
    return field(site, 'name'), field(site, 'role'), field(site, 'headline'), projects


def main():
    if not CHROME:
        raise SystemExit('Google Chrome or Chromium is required.')
    name, role, headline, projects = read_content()
    os.makedirs(os.path.join(PUBLIC, 'og'), exist_ok=True)
    render(default_og(name, role, headline), os.path.join(PUBLIC, 'og/default.png'), 1200, 630)
    for p in projects:
        cover = os.path.join(PUBLIC, p['src'].lstrip('/'))
        kind = 'Hackathon' if p['type'] == 'hackathon' else 'Personal'
        render(project_og(p['title'], p['tagline'], kind, cover, name), os.path.join(PUBLIC, f"og/{p['slug']}.png"), 1200, 630)
    write_icons()


def write_icons():
    # Header logo (shown as a 32px circle; 96px for sharp high-resolution screens), saved as WebP.
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, 'avatar.png')
        render(icon(96, circle=False, crop=HEADER_CROP), png, 96, 96)
        cwebp = shutil.which('cwebp')
        if not cwebp:
            raise SystemExit('cwebp is required for the header avatar (brew install webp).')
        subprocess.run([cwebp, '-quiet', '-q', '90', '-m', '6', png, '-o', os.path.join(PUBLIC, 'images', 'avatar.webp')], check=True)
        print('wrote public/images/avatar.webp')
    render(icon(48, circle=True), os.path.join(PUBLIC, 'favicon-48.png'), 48, 48, transparent=True)
    render(icon(96, circle=True), os.path.join(PUBLIC, 'favicon-96.png'), 96, 96, transparent=True)
    render(icon(180, circle=False), os.path.join(PUBLIC, 'apple-touch-icon.png'), 180, 180)


if __name__ == '__main__':
    import sys
    if sys.argv[1:] == ['--icons']:  # only the favicons / home-screen icon
        write_icons()
    else:
        main()
