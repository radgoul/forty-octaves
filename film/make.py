"""Makes forty-octaves.mp4 from the real app. Needs Python with Playwright, and HandBrakeCLI.
   python make.py sound | frames <part> <parts> | stills <sec> ... | join <HandBrakeCLI>"""
import base64, glob, io, json, os, struct, subprocess, sys, wave
from pathlib import Path
from playwright.sync_api import sync_playwright
HERE = Path(__file__).parent; TMP = HERE / 'tmp'; TMP.mkdir(exist_ok=True)
lines = dict(l.rstrip().split('|', 1) for l in open(HERE / 'lines.txt', encoding='utf-8') if '|' in l)
def secs(p):
    with wave.open(str(p)) as w: return w.getnframes() / w.getframerate()
dur = {n: secs(HERE / 'voice' / f'{n}.wav') for n in lines}

def opened(p):
    pg = p.chromium.launch().new_page(viewport={'width': 1920, 'height': 1080})
    pg.on('pageerror', lambda e: print('PAGE ERROR', e))
    pg.goto((HERE.parent / 'index.html').as_uri()); pg.add_script_tag(path=str(HERE / 'film.js'))
    pg.evaluate('a => { window.film = buildFilm(a[0], a[1]); }', [dur, lines])
    return pg
job = sys.argv[1]
if job != 'join':
  with sync_playwright() as p:
    pg = opened(p); end = pg.evaluate('film.end'); total = int(end * 30)
    if job == 'sound':
        r = pg.evaluate('v => filmSound(film, v)', {n: base64.b64encode((HERE / 'voice' / f'{n}.wav').read_bytes()).decode() for n in lines})
        with wave.open(str(TMP / 'sound.wav'), 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(48000); w.writeframes(base64.b64decode(r['b64']))
        print('seconds', round(end, 1), 'peak before levelling', round(r['peak'], 2), 'rms dB', round(r['rms'], 1))
        print(json.dumps(pg.evaluate('film.says.map(s => [s.n, +s.t.toFixed(1)])')))
    else:
        pg.evaluate('filmStage()'); shot = lambda f: pg.screenshot(path=str(f), type='jpeg', quality=93)
        if job == 'stills':
            want = {int(float(s) * 30): s for s in sys.argv[2:]}
            for n in range(max(want) + 1):
                pg.evaluate('n => filmFrame(film, n)', n)
                if n in want: shot(TMP / f'still_{float(want[n]):05.1f}.jpg')
        else:
            part, parts = int(sys.argv[2]), int(sys.argv[3]); a, b = total * part // parts, total * (part + 1) // parts
            pg.evaluate('a => { for (let n = 0; n < a; n++) filmFrame(film, n); }', a)
            for n in range(a, b): pg.evaluate('n => filmFrame(film, n)', n); shot(TMP / f'f{n:05}.jpg')
            print('part', part, b - a, 'frames of', total)
else:  # frames + sound -> plain AVI -> HandBrake -> mp4
    fr = sorted(TMP.glob('f?????.jpg')); snd = wave.open(str(TMP / 'sound.wav')); per = 1600
    ck = lambda i, d: i + struct.pack('<I', len(d)) + d + b'\0' * (len(d) & 1); ls = lambda k, d: ck(b'LIST', k + d); N = len(fr)
    avih = struct.pack('<14I', 33333, 0, 0, 0x10, N, 0, 2, 1 << 20, 1920, 1080, 0, 0, 0, 0)
    sv = b'vidsMJPG' + struct.pack('<IHHIIIIIIII4H', 0, 0, 0, 0, 1, 30, 0, N, 1 << 20, 0xffffffff, 0, 0, 0, 1920, 1080)
    sa = b'auds\1\0\0\0' + struct.pack('<IHHIIIIIIII4H', 0, 0, 0, 0, 1, 48000, 0, N * per, 1 << 16, 0xffffffff, 4, 0, 0, 0, 0)
    vf = struct.pack('<IiiHH4sIiiII', 40, 1920, 1080, 1, 24, b'MJPG', 1920 * 1080 * 3, 0, 0, 0, 0); af = struct.pack('<HHIIHH', 1, 2, 48000, 192000, 4, 16)
    hdr = ls(b'hdrl', ck(b'avih', avih) + ls(b'strl', ck(b'strh', sv) + ck(b'strf', vf)) + ls(b'strl', ck(b'strh', sa) + ck(b'strf', af)))
    with open(TMP / 'film.avi', 'wb') as f:
        f.write(b'RIFF\0\0\0\0AVI ' + hdr); at = f.tell(); f.write(b'LIST\0\0\0\0movi'); idx = b''; pos = 4
        for j in fr:
            for tag, d in ((b'00dc', j.read_bytes()), (b'01wb', snd.readframes(per).ljust(per * 4, b'\0'))):
                c = ck(tag, d); f.write(c); idx += tag + struct.pack('<III', 0x10, pos, len(d)); pos += len(c)
        f.write(ck(b'idx1', idx)); size = f.tell(); f.seek(4); f.write(struct.pack('<I', size - 8)); f.seek(at + 4); f.write(struct.pack('<I', pos))
    out = HERE / 'forty-octaves.mp4'
    r = subprocess.run([sys.argv[2], '-i', str(TMP / 'film.avi'), '-o', str(out), '-e', 'x264', '-q', '25', '-r', '30', '--cfr', '-E', 'av_aac', '-B', '160', '--optimize', '--crop', '0:0:0:0', '-w', '1920', '-l', '1080'], capture_output=True, text=True, errors='replace')
    print(N, 'frames', out.stat().st_size if out.exists() else r.stderr[-800:])
