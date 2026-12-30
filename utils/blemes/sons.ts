// Sons et musique fabriqués par le navigateur. Composition originale : une basse lente et une boîte à musique fêlée.
type Son = 'des' | 'pas' | 'coup' | 'tir' | 'mort' | 'fouille' | 'lumiere' | 'mord' | 'boum' | 'souffle' | 'horde' | 'courant' | 'magie' | 'sirene' | 'gagne' | 'perdu';
const hz = (n: number) => 440 * 2 ** ((n - 69) / 12);

export function creerSons() {
  let ctx: AudioContext | undefined, sortie: GainNode, bruit: AudioBuffer, boucle: ReturnType<typeof setInterval> | undefined, pas = 0, suivant = 0;
  const api = { muet: false, tension: 0, reveiller, jouer, muette, arreter };

  function note(t: number, n: number, d: number, v: number, forme: OscillatorType = 'triangle', fin = n, coupure = 3000) {
    if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = forme; f.type = 'lowpass'; f.frequency.value = coupure;
    o.frequency.setValueAtTime(hz(n), t); o.frequency.exponentialRampToValueAtTime(hz(fin), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(f).connect(g).connect(sortie); o.start(t); o.stop(t + d + 0.05);
  }
  function souffle(t: number, d: number, v: number, freq: number, type: BiquadFilterType = 'bandpass', vers = freq) {
    if (!ctx) return;
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = bruit; s.loop = true; f.type = type; f.Q.value = 1.2;
    f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(vers, t + d);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f).connect(g).connect(sortie); s.start(t); s.stop(t + d);
  }
  function reveiller() { // à appeler depuis un geste : les téléphones l'exigent
    if (!ctx) {
      ctx = new AudioContext();
      sortie = ctx.createGain(); sortie.gain.value = api.muet ? 0 : 0.8; sortie.connect(ctx.destination);
      bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const b = bruit.getChannelData(0); for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
    }
    ctx.resume();
    if (!boucle) { suivant = ctx.currentTime + 0.1; boucle = setInterval(musique, 200); }
  }
  // 32 pas de 0,36 s ; la pulsation se resserre quand la horde grossit.
  const MELODIE = [74, 0, 0, 77, 0, 0, 73, 0, 0, 0, 69, 0, 0, 0, 0, 0, 74, 0, 0, 79, 0, 0, 77, 0, 0, 0, 70, 0, 0, 68, 0, 0], BASSES = [38, 38, 34, 33];
  function musique() {
    if (!ctx || ctx.state !== 'running' || document.hidden) { if (ctx) suivant = Math.max(suivant, ctx.currentTime); return; }
    while (suivant < ctx.currentTime + 0.4) {
      const t = suivant, i = pas % 32, b = BASSES[Math.floor(pas / 16) % 4];
      if (i % 8 === 0) { note(t, b, 2.8, 0.13, 'sawtooth', b, 240); note(t, b + 7, 2.8, 0.05, 'sawtooth', b + 7.05, 400); }
      if (MELODIE[i] && Math.floor(pas / 32) % 3 !== 2) { note(t, MELODIE[i], 1.4, 0.045, 'sine', MELODIE[i] - 0.12); note(t, MELODIE[i] + 19, 0.5, 0.012, 'sine'); }
      if (api.tension > 0.35 && i % 4 === 0) note(t, 33, 0.22, 0.2 * api.tension, 'sine', 24);
      if (api.tension > 0.65 && i % 2 === 1) souffle(t, 0.05, 0.05, 6000, 'highpass');
      suivant += 0.36; pas++;
    }
  }
  function jouer(s: Son) {
    if (!ctx || ctx.state !== 'running' || api.muet) return;
    const t = ctx.currentTime;
    if (s === 'des') for (let i = 0; i < 9; i++) souffle(t + i * 0.055 + Math.random() * 0.03, 0.04, 0.35, 1800 + Math.random() * 1600);
    if (s === 'pas') { souffle(t, 0.05, 0.16, 700); note(t, 50, 0.07, 0.1, 'sine', 40); }
    if (s === 'coup') { note(t, 48, 0.18, 0.4, 'triangle', 28); souffle(t, 0.09, 0.4, 1200); note(t, 86, 0.25, 0.06, 'square', 85); }
    if (s === 'tir') { souffle(t, 0.16, 0.2, 900, 'bandpass', 3000); note(t + 0.16, 90, 0.4, 0.12, 'sine', 89.8); note(t + 0.16, 97, 0.3, 0.07, 'sine'); }
    if (s === 'mort') { note(t, 55, 0.45, 0.12, 'sawtooth', 36, 700); souffle(t + 0.1, 0.35, 0.18, 500); }
    if (s === 'fouille') [67, 71, 74, 79].forEach((n, i) => note(t + i * 0.07, n, 0.35, 0.1));
    if (s === 'lumiere') { note(t, 47, 0.5, 0.08, 'square', 47.1, 900); note(t + 0.08, 83, 0.6, 0.06, 'sine'); }
    if (s === 'mord') { note(t, 44, 0.3, 0.3, 'sawtooth', 32, 900); souffle(t, 0.15, 0.4, 400); }
    if (s === 'boum') { note(t, 45, 0.8, 0.6, 'sine', 20); souffle(t, 0.7, 0.6, 1500, 'lowpass', 90); }
    if (s === 'souffle') souffle(t, 0.9, 0.35, 400, 'bandpass', 1400);
    if (s === 'horde') for (const d of [0, 0.15, 0.4]) note(t + d, 41 + d * 8, 0.9, 0.09, 'sawtooth', 37, 420);
    if (s === 'courant') { note(t, 35, 1.6, 0.25, 'sawtooth', 47, 700); [62, 66, 69, 74, 78].forEach((n, i) => note(t + 0.6 + i * 0.1, n, 1.4, 0.09)); }
    if (s === 'magie') { note(t, 62, 0.7, 0.1, 'sine', 81); note(t + 0.05, 63, 0.7, 0.07, 'sine', 82); souffle(t, 0.6, 0.16, 500, 'bandpass', 3500); }
    if (s === 'sirene') { note(t, 45, 1.5, 0.16, 'sawtooth', 57, 900); note(t + 1.3, 57, 1.6, 0.16, 'sawtooth', 44, 900); }
    if (s === 'gagne') [62, 66, 69, 74, 69, 74, 78, 81].forEach((n, i) => note(t + i * 0.13, n, 0.8, 0.12));
    if (s === 'perdu') [57, 53, 50, 45, 38].forEach((n, i) => note(t + i * 0.3, n, 1.2, 0.14, 'sawtooth', n - 0.3, 700));
  }
  function muette(v: boolean) { api.muet = v; if (ctx) sortie.gain.value = v ? 0 : 0.8; }
  function arreter() { clearInterval(boucle); boucle = undefined; ctx?.close(); ctx = undefined; }
  return api;
}
