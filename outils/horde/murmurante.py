"""La Murmurante : visage caché sous de longs cheveux noirs, robe trempée qui traîne, éclats de glace au-dessus des paumes."""
from personnages import *
def fabrique():
    c = corps(mac(cf_y=.7, cf_o=.3, uf_ynn=.6, uf_yan=.4), 20); P = {}; man = mannequin(c); e = c.oeil
    P['peau'] = peint(peau(c, tete_mains(c, .02, .16), '#77776a', '#4b3a34', '#241d18', '#241c18', True, sale=crasse(c, '#5b6052')), matiere_peinte('peau', .5, ('grain', 90, .5))); P['peau']['source'] = 'corps'
    o = volume(c, .02, .011, .012, .2, .013, False); enleve(o, lambda p: p.z < .014 + .03 * max(0, bruit((p.x, p.y, 0), 24, 3)) or (p.z > c.cou - .05 and abs(p.x) < .2 and p.z > c.cou - .03 - p.y * .4)); poignets(o, c, .16)
    p = pts(o); a = np.arctan2(p[:, 1] - .02, p[:, 0]); k = np.clip((c.bassin - p[:, 2]) / c.bassin, 0, 1); f = 1 + k ** 1.5 * (.13 + .12 * np.sin(a * 13) + .06 * np.sin(a * 23 + 1)); bas = p[:, 2] < c.bassin; bas &= np.abs(p[:, 0]) < .5; p[bas, 0] *= f[bas]; p[bas, 1] = .02 + (p[bas, 1] - .02) * f[bas]; pose(o, p); lisse(o, 1); s = copie(o, 'simple'); o = subdiv(epaisseur(o, .004))
    deplace(o, lambda q: .007 * bruit((q[0] * 1.6, q[1] * 1.6, q[2] * .12), 22) + .0012 * bruit(q, 40)); P['robe'] = peint(o, matiere('robe', ('#38342b', '#575144'), .42, bump=('grain', 26, .6), tache=[('#1d1a15', 5, .54), ('#6a4a22', 6, .63)])); P['robe']['source'] = 'tout'; P['robe']['jupe'] = .75; P['robe']['lissew'] = 5
    T = Enveloppe(c, P['robe'], borne=.2); G, r = seme(c, lambda p: p[2] > e[2] + .045 or (p[1] > e[1] + .045 and p[2] > e[2] - .03), 300, 9); g = []
    for p, m in G:
        av = p.y < e[1] + .075; q = Vector((p.x * (3 if not av else 1.2), (-1.1 if abs(p.x) < .045 else -.25) if av else 1.0, 0)); g.append((tombe(T, p, m, r.uniform(.62, .95) if not av else r.uniform(.55, .85), .04, r.uniform(.008, .022), .3, .004, r, q), r.uniform(.6, 1.15)))
    for x in np.linspace(-.058, .058, 13):   # rideau devant le visage
        h = Surface(P['peau']).face(x * .5, e[2] + .085)[0]; pas = [h + Vector((0, -.004, 0)), Vector((x, h.y - .03, e[2] + .05)), Vector((x * 1.1, min(h.y - .035, e[1] - .055), e[2] - .02)), Vector((x * 1.12, e[1] - .062, e[2] - .1))] + [Vector((x * (1.1 - .3 * t), e[1] - .062 - .02 * t + r.normal(0, .004), e[2] - .1 - (.42 + r.uniform(0, .14)) * t)) for t in (.3, .6, .85, 1)]; g.append((pas, 1.5))
    P['cheveux'] = peint(joindre('cheveux', crane(c, lambda p: p[2] > e[2] + .03 or p[1] > e[1] + .05 and p[2] > e[2] - .05, .009), meches(g, .0125, 5, .5)), matiere('cheveux', ('#0b0a09', '#1c1917'), .4, bump=('grain', 70, .5), tache=('#2c2824', 12, .66))); P['cheveux']['source'] = 'corps'; P['cheveux']['os'] = 'head'; del P['cheveux']['os']
    plie(c, [P['peau']], 'r', *OUVERTE); plie(c, [P['peau']], 'l', *OUVERTE); return c, P, {'robe': s}, {'lueurs': [{'os': f'hand_{q}', 'p': creux(c, q, .11), 'c': '#8fd0ff', 't': .045, 'f': 'eclat'} for q in 'lr']}
rendu('murmurante', fabrique, {'peau': 1500, 'robe': 1800, 'cheveux': 2100}, {'peau': 1.2})
