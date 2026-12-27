// Salon de jeu entre téléphones, comme le blind test : pas de serveur à nous.
// Deux relais MQTT publics en parallèle (si l'un tombe, l'autre suffit), messages chiffrés avec une clé tirée du code.
const RELAIS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];

export type Salon = { ouvert: () => boolean; envoyer: (o: Record<string, unknown>, garder?: boolean) => Promise<void>; relancer: () => void; fermer: () => void };

const charger = (src: string) => new Promise<void>((ok, ko) => {
  if (document.querySelector(`script[src="${src}"]`)) return ok();
  const s = document.createElement('script');
  s.src = src;
  s.onload = () => ok();
  s.onerror = () => { s.remove(); ko(new Error(src)); };
  document.head.append(s);
});

export const nouvelId = () => [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('');
export const nouveauCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return [...crypto.getRandomValues(new Uint8Array(6))].map((b) => A[b % A.length]).join(''); };
export const codeValide = (c: string) => /^[A-Z2-9]{6}$/.test(c);

export async function qrSvg(texte: string): Promise<string> {
  await charger('/blindtest/qrcode.js');
  const q = (window as any).qrcode(0, 'M');
  q.addData(texte);
  q.make();
  return q.createSvgTag({ cellSize: 4, margin: 8, scalable: true });
}

export async function ouvrirSalon(jeu: string, code: string, maitre: boolean, surMessage: (o: any) => void, surLien: (ouvert: boolean) => void): Promise<Salon> {
  await charger('/blindtest/mqtt.min.js');
  const mqtt = (window as any).mqtt;
  const texte = new TextEncoder();
  const brut = await crypto.subtle.importKey('raw', texte.encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: texte.encode('boardgames-' + jeu), iterations: 100000 }, brut, 384));
  const cle = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const base = 'bg' + jeu + '/' + [...bits.slice(32)].map((b) => b.toString(16).padStart(2, '0')).join('');
  const ecoute = base + (maitre ? '/p' : '/s');
  const parle = base + (maitre ? '/s' : '/p');
  const vus = new Set<string>();
  let fini = false;

  const clients: any[] = RELAIS.map((url) => {
    const m = mqtt.connect(url, { protocolVersion: 5, clientId: 'bg' + nouvelId(), keepalive: 6, reconnectPeriod: 1000, connectTimeout: 6000, queueQoSZero: false });
    m.on('connect', () => { m.subscribe(ecoute, { qos: 1 }); if (!fini) surLien(true); });
    m.on('close', () => { if (!fini) surLien(ouvert()); });
    m.on('error', () => {});
    m.on('message', async (_: string, b: Uint8Array) => {
      if (!b.length || fini) return;
      try {
        const d = new Uint8Array(b);
        const o = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, cle, d.slice(12))));
        if (vus.has(o.k) || fini) return; // déjà reçu par l'autre relais
        vus.add(o.k);
        surMessage(o);
      } catch { /* message étranger */ }
    });
    return m;
  });
  const ouvert = () => clients.some((m) => m.connected);
  const relancer = () => { if (!fini) for (const m of clients) m.end(true, {}, () => { if (!fini) m.reconnect(); }); };
  // Un téléphone verrouillé ou parti sur une autre app garde une connexion morte qui se croit ouverte : on la refait au retour.
  let cache = 0;
  const reveil = () => {
    if (document.hidden) cache = Date.now();
    else if (Date.now() - cache > 2000 || !ouvert()) relancer();
  };
  document.addEventListener('visibilitychange', reveil);
  addEventListener('online', relancer);

  return {
    ouvert,
    relancer,
    async envoyer(o, garder = false) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const x = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, cle, texte.encode(JSON.stringify({ ...o, k: nouvelId() }))));
      const d = new Uint8Array(12 + x.length);
      d.set(iv);
      d.set(x, 12);
      for (const m of clients) if (m.connected) m.publish(parle, mqtt.Buffer ? mqtt.Buffer.from(d) : d, { qos: 1, retain: garder, properties: { messageExpiryInterval: 43200 } });
    },
    fermer() {
      fini = true;
      document.removeEventListener('visibilitychange', reveil);
      removeEventListener('online', relancer);
      for (const m of clients) setTimeout(() => m.end(), 800);
    },
  };
}
