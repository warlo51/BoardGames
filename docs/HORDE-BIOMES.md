# Horde : voile noir, nouveaux décors et milieux (01/01/2027)

Demande de 11h12 : une carte qui se découvre au fur et à mesure, beaucoup de nouveaux décors, des zones de forêt, de lac et d'autres milieux, et une génération qui garde les milieux cohérents.

- **Voile** : `E.explore` (une case, un caractère), levé par `leveVoile` après chaque action, rayon 8 avec ligne de vue (`VISION`). Aucune règle n'en dépend ; l'interface retire les cases, ennemis et repères cachés. Rendu : dernière passe de `utils/horde/image.ts`, d'après la profondeur. Missions et parties libres.
- **Décors** : lots 5 et 6, 98 objets (`outils/horde/decor/demandes/biblio5.py`), tous visibles avec leur description sur `/horde/bibliotheque`.
- **Lieux** : `utils/horde/essai-mission/biomes.ts`. Quinze lieux de nature et trois de ville de plus. Plan en texte ; « , » reçoit un semis, « p » une passerelle.
- **Variété** : `lilas` est le quartier des missions, inchangé ; `lilas~12` est le même lieu habillé par la graine 12 (miroir, boutiques, mobilier, végétation).
- **Cohérence** : `VOISINS` dit quels milieux se touchent. `carte()` fait grandir des régions d'un seul tenant. Le quai prolonge le lac.
- **Sol** : `terrain()` dans `sol.ts`, une nappe dont les couleurs se fondent, creusée sous l'eau.
- **Embuscades** : peu de maisons en nature, donc `contree()` fait sortir des Éteints au premier pas dans un nouveau lieu (`MEUTE`).
- **Robot**, trois héros, Nuit, durée et horde normales, victoires : deux 87 %, quatre 66 %, six 60 %, huit 73 %, douze 72 % (29 parties seulement pour douze).
