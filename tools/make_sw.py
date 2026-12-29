# Erzeugt sw.js mit der Liste aller Spieldateien (Offline-Start, als App installierbar).
# Nach jeder Änderung an Dateien neu laufen lassen: python tools/make_sw.py
import hashlib, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
FILES = ['./', 'index.html', 'style.css', 'manifest.json']
# Jahr 2027: css/jahr, js/jahr und art/jahr mit allen Unterordnern (jeder Monat hat eigene Ordner, Agenten legen dort frei Dateien an)
# Ibiza-Welt: css/ibiza, js/ibiza (mit dem Ortsverzeichnis orte.gen.js) und art/ibiza-welt genauso (je Paket ein Ordner).
# Bewusst nicht dabei: die gebackene Karte art/ibiza/ (auch die Innenkarten in-gym, in-personal, in-dach-lobby): rund 14 MB, die
# Ansicht lädt ihre Bildstücke bei Bedarf.
# Zusatzkarten der Ibiza-Welt (Stadt, Dach, Tunnel, Meer): die Karten js/quest/karten/*.js und ihre Orte js/ibiza/orte/*.js (steckt in js/ibiza/**) sind dabei,
# ihre gebackenen Bilder art/ibiza/in-<id>/ bleiben draußen wie die des Resorts.
# Zweite Welt (Februar): js/park, css/park und die Bilder ihrer Pakete art/park/<paket>/*.png genauso. Ihre gebackenen Karten sind .webp
# unter art/park/karte-<id>/ (rund 120 MB) und bleiben draußen, auch wenn dort einmal ein .png liegt (Filter in der Schleife).
for pattern in ['css/*.css', 'css/jahr/*.css', 'js/*.js', 'js/quest/*.js', 'js/quest/advent/*.js', 'js/quest/kraemer/*.js', 'js/quest/karten/*.js', 'js/net/*.js', 'js/jahr/**/*.js', 'css/ibiza/*.css', 'js/ibiza/**/*.js', 'css/park/*.css', 'js/park/**/*.js', 'art/*.png', 'art/jahr/**/*.png', 'art/ibiza-welt/**/*.png', 'art/park/**/*.png', 'sprites/*.png', 'vendor/leaflet/*.js', 'vendor/leaflet/*.css', 'vendor/leaflet/images/*.png']:
    FILES += sorted(f for f in (p.relative_to(ROOT).as_posix() for p in ROOT.glob(pattern)) if not f.startswith('art/park/karte-'))

def inhalt(f):  # so, wie GitHub die Datei ausliefert: Texte liegen dort mit LF, im Arbeitsbaum unter Windows mit CRLF
    b = (ROOT / ('index.html' if f == './' else f)).read_bytes()
    return b if b'\0' in b else b.replace(b'\r\n', b'\n')


werte = {f: hashlib.sha256(inhalt(f)).hexdigest()[:10] for f in FILES}  # Prüfwert je Datei: Was sich nicht geändert hat, nimmt ein Update aus dem alten Vorrat
version = hashlib.sha256(''.join(f + w for f, w in werte.items()).encode()).hexdigest()[:12]

files = ',\n  '.join(f"'{f}': '{w}'" for f, w in werte.items())
(ROOT / 'sw.js').write_text(f"""// Service Worker: Rüther GO läuft komplett offline (auch als installierte App). Erzeugt von tools/make_sw.py – nicht von Hand ändern.
const VERSION = '{version}';
const APP = `app-${{VERSION}}`, FONTS = 'fonts-1', TILES = 'tiles-1', VIDS = 'ruether-vids', TILE_MAX = 3000;
const PRECACHE = {{ // Datei: Anfang ihrer SHA-256
  {files},
}};
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;800&family=Pixelify+Sans:wght@400;700&display=swap';

// Vorrat füllen. GitHub Pages sperrt eine Adresse für Minuten (429), wenn Tausende Anfragen auf einmal kommen; dann lädt auch das Spiel nicht mehr. Darum: Was gleich
// geblieben ist, kommt aus dem alten Vorrat, der Rest mit höchstens 25 Anfragen je Sekunde. Geht eine schief, ist sofort Schluss; der nächste Aufruf der Seite macht hier weiter.
const HELFER = 6, TAKT = 240;
const pruefwert = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].slice(0, 5).map(b => b.toString(16).padStart(2, '0')).join('');
async function fuelle(c) {{
  const alte = await Promise.all((await caches.keys()).filter(k => k.startsWith('app-') && k !== APP).map(k => caches.open(k)));
  const da = new Set((await c.keys()).map(r => r.url)), rest = Object.keys(PRECACHE).map(u => [new URL(u, location.href).href, PRECACHE[u]]).filter(([u]) => !da.has(u));
  let halt = false;
  const hilf = async () => {{
    while (!halt && rest.length) {{
      const [u, wert] = rest.shift(); let r = null;
      for (const a of alte) {{ const x = r ? null : await a.match(u); if (x && await pruefwert(x.clone()) === wert) r = x; }}
      if (r) {{ await c.put(u, r); continue; }}
      const pause = new Promise(ok => setTimeout(ok, TAKT));
      // cache: 'reload' = am HTTP-Cache vorbei: GitHub Pages erlaubt 10 Minuten, sonst landete eine alte index.html/app.js im neuen Stand
      r = await fetch(new Request(u, {{ cache: 'reload' }})); if (!r.ok) throw new Error(`${{r.status}} ${{u}}`);
      await c.put(u, r); await pause;
    }}
  }};
  await Promise.all(Array.from({{ length: HELFER }}, () => hilf().catch(e => {{ halt = true; throw e; }})));
}}

self.addEventListener('install', e => {{
  e.waitUntil((async () => {{
    const c = await caches.open(APP);
    await fuelle(c);
    try {{ // Schriften gleich mitnehmen, damit sie auch beim ersten Offline-Start da sind
      const f = await caches.open(FONTS), res = await fetch(FONT_CSS);
      if (res.ok) {{
        const css = await res.clone().text();
        await f.put(FONT_CSS, res);
        const urls = [...css.matchAll(/url\\((https:[^)]+)\\)/g)].map(m => m[1]);
        await Promise.all(urls.map(u => fetch(u, {{ mode: 'cors' }}).then(r => r.ok && f.put(u, r)).catch(() => {{}})));
      }}
    }} catch {{ /* ohne Netz beim Installieren: Schriften kommen beim nächsten Online-Start */ }}
    await self.skipWaiting();
  }})());
}});

self.addEventListener('activate', e => {{
  e.waitUntil((async () => {{
    for (const k of await caches.keys()) if (k.startsWith('app-') && k !== APP) await caches.delete(k);
    await self.clients.claim();
  }})());
}});

async function trimTiles(c) {{
  const keys = await c.keys();
  for (let i = 0; i < keys.length - TILE_MAX; i++) await c.delete(keys[i]);
}}

self.addEventListener('fetch', e => {{
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin && url.pathname.includes('/vids/')) {{ // v13 §3: Moshes Videos (16 MB) nicht vorab, sondern beim ersten Abspielen in einen
    // eigenen Cache, der Releases überlebt; Range-Anfragen bekommen die volle 200-Antwort (reicht Chrome/Android), darum ohne Request-Header holen
    e.respondWith(caches.open(VIDS).then(async c => (await c.match(url.pathname)) || fetch(url.pathname).then(r => {{ if (r.ok) c.put(url.pathname, r.clone()).catch(() => {{}}); return r; }}).catch(() => Response.error())));
    return;
  }}
  if (url.origin === location.origin) {{ // Spieldateien: erst Cache, dann Netz; Seitenaufrufe (auch ?debug=1) bekommen index.html
    e.respondWith((async () => {{
      const c = await caches.open(APP);
      const hit = req.mode === 'navigate' ? (await c.match('index.html')) : (await c.match(req, {{ ignoreSearch: true }}));
      if (hit) return hit;
      try {{ return await fetch(req); }} catch {{ return req.mode === 'navigate' ? c.match('index.html') : Response.error(); }}
    }})());
    return;
  }}
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {{
    e.respondWith(caches.open(FONTS).then(async c => (await c.match(req)) || fetch(req).then(r => {{ if (r.ok) c.put(req, r.clone()); return r; }})));
    return;
  }}
  if (url.hostname === 'tile.openstreetmap.org') {{ // Kartenkacheln: schon gesehene gehen offline, neue werden nachgeladen
    e.respondWith(caches.open(TILES).then(async c => {{
      const hit = await c.match(req);
      const net = fetch(req).then(r => {{ if (r.ok) c.put(req, r.clone()).then(() => trimTiles(c)); return r; }}).catch(() => hit || Response.error());
      return hit || net;
    }}));
  }}
  // alles andere (Online-Welt, Kurs, Dosenbier-Stops) läuft normal übers Netz und scheitert offline still
}});
""", encoding='utf-8', newline='\n')
print('sw.js', version, len(FILES), 'Dateien')
