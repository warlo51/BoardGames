# Horde : effets des éléments et des attaques magiques

- `utils/horde/elements.ts` : feu, eau, air, terre, lumière, suie, miel. Chaque attaque a trois temps : `charge` sur l'arme, `lance` si la cible est loin, `frappe`, puis une `trace` au sol qui s'éteint.
- Tout est calculé (aucune image, aucune vidéo). Les roches sont de vrais volumes éclairés, avec leur ombre.
- `image.ts` : jusqu'à quatre ondes (`chocs`) tordent l'image au moment du coup.
- Les matières sont gardées en réserve et préparées au chargement (`prepare`), pour éviter un à-coup au premier sort.
- `sorts.ts`, `element()` : branche l'élément de l'arme sur l'attaque. Les six pouvoirs des héros sont enrichis au même endroit.
- `M.el.actif = false` rend les anciens effets. Page `/horde/eteints`, bouton « Effets : nouveaux / anciens ».
- `aura()` : ce que porte une arme élémentaire tenue en main (seconde peau sur ses formes, et flammes, filets d’eau, vent ou éclats de roche autour). Branché dans `arsenal.ts`, armes personnelles et armes trouvées. La copie tenue en main gauche ne la porte pas.
- Les règles du jeu ne changent pas.
