// Plays the real app on a fixed timeline. Loaded into index.html by make.py.
function buildFilm(dur, lines) {
  const ev = [], caps = [], says = [], K = oddKeys, S = n => soundKeys[n], L = n => lightKeys[(n + 6) % 12];
  let t = 0; const A4 = 21;
  const on = (at, id, key, f) => ev.push({ t: at, op: 's', id, key, f: f ?? key.f }), off = (at, id) => ev.push({ t: at, op: 'e', id });
  const slide = (at, len, id, x0, x1, curve = u => u) => { ev.push({ t: at, op: 's', id, f: fAt(x0) }); for (let u = 0; u < len; u += 1 / 60) ev.push({ t: at + u, op: 'g', id, f: fAt(x0 + (x1 - x0) * curve(u / len)) }); };
  const line = (n, gap = .35) => { // speaks a line, returns [start, end]; captions one sentence at a time
    const a = t, d = dur[n], parts = lines[n].match(/[^.?]+[.?]/g).map(s => s.trim()), w = parts.map(p => p.length + 9), sum = w.reduce((x, y) => x + y);
    says.push({ t: a, n }); let c = a; parts.forEach((p, i) => { const l = d * w[i] / sum; caps.push({ t: c, end: c + l, p }); c += l; });
    ev.push({ t: a, op: 'duck', v: .34 }, { t: a + d - .15, op: 'duck', v: .8 }); t = a + d + gap; return [a, a + d];
  };
  let a, b; const ease = u => u * u * (3 - 2 * u);
  on(.3, 'a', S(A4)); t = 1.5; [a, b] = line('01', .2); off(b, 'a');
  a = t; slide(a, dur['02'], 'a', xAt(440), xAt(48), ease); line('02', .7); off(t, 'a');
  a = t; slide(a, dur['03'] * .55, 'a', xAt(110), xAt(24e3), u => u); [a, b] = line('03', .5); on(b - 1.1, 'b', K.Ultrasound); off(a + dur['03'] * .55, 'a'); off(t - .1, 'b');
  a = t; [27.5, 55, 110, 220, 440, 880, 1760, 3520].forEach((f, i) => { on(a + .5 + i * .42, 'a', null, f); off(a + .8 + i * .42, 'a'); });
  [a, b] = line('04', 0); slide(b - .5, 1.5, 'a', xAt(3520), xAt(L(9).f), ease); off(b + 1, 'a'); on(b + 1, 'b', L(9)); t = b + 1.9;
  [a, b] = line('05', .3); off(b + .1, 'b');
  a = t; on(a + 1, 'a', S(A4)); off(a + 2.6, 'a'); on(a + 2.75, 'b', L(9)); off(a + 4.1, 'b'); line('06', .4);
  [a, b] = line('07', 1.5); on(b - .75, 'a', K['AM radio']); off(t - .1, 'a');
  a = t; [a, b] = line('08', 1.4); on(a + .15, 'a', K['Wi-Fi']); off(t - .55, 'a'); t += .25;
  line('09', .35);
  a = t; [a, b] = line('10', .4); on(a + .5, 'a', K['Body heat']); off(t - .1, 'a');
  a = t; for (let i = 0; i < 12; i++) { on(a + .3 + i * .36, 'a', lightKeys[i]); off(a + .3 + i * .36 + .34, 'a'); } line('11', .4);
  a = t; line('12', .3); on(a + .2, 'a', lightKeys[11]); off(a + .95, 'a'); on(a + 1, 'b', K.Sunburn); off(t - .05, 'b');
  a = t; line('13', 1.1); on(a, 'a', K['X-ray']); off(t - .1, 'a');
  a = t; line('14', .5); on(a, 'a', K.Banana); off(t - .1, 'a');
  a = t; line('15', .7); on(a, 'a', K.Record); off(a + 4, 'a');
  a = t; [a, b] = line('16', .8); on(a + 1.1, 'a', K['The end']); off(t - .2, 'a');
  a = t; slide(a + .2, dur['17'] - .1, 'a', .036, .999); [a, b] = line('17', .5); off(b + .1, 'a');
  line('18', .3);
  a = t; const tune = SONGS[0][0].split(' ').map(Number).slice(0, 30); let c = a;
  for (let i = 0; i < 30; i += 2) { const d = tune[i + 1] * 60 / 150; on(c, 'a', L(tune[i])); off(c + d * .88, 'a'); c += d; }
  t = c; [0, 4, 7].forEach((n, i) => { on(t + i * .09, 'c' + i, L(n)); off(t + 2.1, 'c' + i); });
  const card = t + 1.9, end = card + 3.6;
  ev.push({ t: 0, op: 'duck', v: .8 }); ev.sort((x, y) => x.t - y.t);
  return { ev, caps, says, card, end };
}
function doEvent(e) {
  if (e.op === 's') start(e.id, e.f, e.key); else if (e.op === 'g') glide(e.id, e.f); else if (e.op === 'e') end(e.id);
}
async function filmSound(film, voices64) {
  busy = true; setOctave(3); $('vol').value = 100; $('vol').oninput();
  const ctx = new OfflineAudioContext(2, Math.ceil(film.end * 48000), 48000); T = 0; wake(ctx); wake = () => {};
  for (const { t, n } of film.says) { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = await ctx.decodeAudioData(Uint8Array.from(atob(voices64[n]), c => c.charCodeAt(0)).buffer); g.gain.value = 1.5; src.connect(g).connect(ctx.destination); src.start(t); }
  for (const e of film.ev) { T = e.t; if (e.op === 'duck') out.gain.setTargetAtTime(e.v, T, .12); else doEvent(e); }
  const buf = await ctx.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1); let peak = 0, sum = 0;
  for (let i = 0; i < L.length; i++) { peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i])); sum += L[i] ** 2; }
  const k = .87 / peak, pcm = new Int16Array(L.length * 2); for (let i = 0; i < L.length; i++) { pcm[2 * i] = L[i] * k * 32767; pcm[2 * i + 1] = R[i] * k * 32767; }
  const u = new Uint8Array(pcm.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return { b64: btoa(s), peak, rms: 20 * Math.log10(Math.sqrt(sum / L.length) * k) };
}
function filmStage() {
  busy = true; setOctave(3); audio = () => null; wake = () => {};
  document.head.insertAdjacentHTML('beforeend', `<style>#bar{display:none!important}main{grid-template-rows:27% 72px 1fr 96px!important}#read{bottom:140px!important}#what{font-size:27px!important;max-width:30em!important}#axis span{font-size:21px!important}.key{transition:none!important}
  #cap{position:fixed;left:3%;right:3%;bottom:34px;z-index:5;font-size:46px;font-weight:350;line-height:1.15;text-align:center;color:var(--ink)}#cap span{padding:6px 18px;border-radius:12px}.cam #cap span{background:#000}
  #dot{position:fixed;width:26px;height:26px;margin:-13px;border-radius:50%;background:var(--ink);z-index:4;display:none}
  #card{position:fixed;inset:0;background:#000;z-index:9;display:grid;place-content:center;text-align:center;color:#fff;opacity:0}#card b{font-weight:300;font-size:150px;line-height:1}#card p{font-size:40px;margin:36px 0 0}</style>`);
  document.body.insertAdjacentHTML('beforeend', '<div id="dot"></div><div id="cap"><span></span></div><div id="card"><b>Forty Octaves</b><p>radgoul.github.io/forty-octaves</p></div>');
  $('hz').textContent = ''; $('what').textContent = ''; size();
}
let evAt = 0;
function filmFrame(film, n) {
  const t = n / 30;
  while (evAt < film.ev.length && film.ev[evAt].t <= t) { const e = film.ev[evAt++]; if (e.op !== 'duck') doEvent(e); }
  draw(1 / 30);
  const c = film.caps.find(c => t >= c.t && t < c.end); document.querySelector('#cap span').textContent = c ? c.p : '';
  const w = [...voices].filter(v => v.held && !v.key).at(-1); $('dot').style.display = w ? 'block' : 'none'; if (w) { $('dot').style.left = w.x * 100 + '%'; $('dot').style.top = midY + 'px'; }
  $('card').style.opacity = Math.max(0, Math.min(1, (t - film.card) / .7));
}
