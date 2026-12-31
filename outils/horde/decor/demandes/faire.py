"""Écrit les demandes de la bibliothèque de décors. Usage : python3 faire.py [lotN | nom ...]"""
import sys, os, json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from biblio import *
import biblio2, biblio3
choix, fiches = sys.argv[1:], []
for i, (nom, q) in enumerate(OBJETS.items()):
    if not choix or nom in choix or f"lot{q['lot']}" in choix:
        o = Objet(11 + i); q['f'](o); o.ecrire(nom); open(nom + '.txt', 'w').write(f"{q['nom']} ({q['etat']}). {q['texte']}\nPlace au sol : {q['cases']} case(s).\n{STYLE}\n")
    fiches.append({k: v for k, v in q.items() if k != 'f'})
fam = list(dict.fromkeys(['Sols', 'Murs et portes', 'Bâtiments'] + [f['famille'] for f in fiches])); fiches.sort(key=lambda f: fam.index(f['famille'])); json.dump(fiches, open('../../../../utils/horde/bibliotheque.json', 'w'), ensure_ascii=False, indent=1); print(len(fiches), 'objets')
