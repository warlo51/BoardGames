"""Écrit les demandes de la bibliothèque de décors. Usage : python3 faire.py [lotN | nom ...]"""
import sys, os, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from biblio import *
import biblio2, biblio3, biblio4, biblio5, biblio6
choix, fiches = sys.argv[1:], []
for i, (nom, q) in enumerate(OBJETS.items()):
    if not choix or nom in choix or f"lot{q['lot']}" in choix:
        o = Objet(11 + i); q['f'](o)
        for x in o.P:
            if x[0] == 'anneau': x[3][2] = round(x[3][2] * .35, 4)   # le PC compte l'épaisseur hors tout
        o.ecrire(nom); open(nom + '.txt', 'w').write(f"{q['nom']} ({q['etat']}). {q['texte']}\nPlace au sol : {q['cases']} case(s).\n{STYLE}\n")
    fiches.append({k: v for k, v in q.items() if k != 'f'})
fam = list(dict.fromkeys(['Sols', 'Murs et portes', 'Bâtiments'] + [f['famille'] for f in fiches])); fiches.sort(key=lambda f: fam.index(f['famille'])); json.dump(fiches, open('../../../../utils/horde/bibliotheque.json', 'w'), ensure_ascii=False, indent=1); print(len(fiches), 'objets')
