# Horde · Tiago | journal de reprise du 31/12/2026

Lire la dernière étape avant de continuer. Compléter ce fichier après chaque étape avec les fichiers, contrôles et la suite. Aucune mise en production sans validation. Branche horde, base d45a141. Voir aussi HORDE.md et les 5 références privées de Blender-Horde/references/ sur le NAS.

## 1. Inventaire

Tiago existe déjà sous public/horde/3d/tiago.glb (514 804 octets). Maillage unique, 3 textures WebP, animation procédurale dans utils/horde/modeles.ts. Garder les os, les axes des mains, la pelle et le silence. Cible : barbe et boucles noires, chemise ivoire, tablier violet fariné. L’atelier Windows ne prend que des primitives statiques. Conserver le GLB original, travailler sur une variante séparée. Suite : inspecter les pièces et préparer le portrait puis la variante animée.
## 2. Portrait et vignette

Deux WebP vérifiés par SHA-256, tiago-fournil.webp (600 × 900) et tiago-fournil-visage.webp (168 × 168) dans public/horde/img/heros. utils/horde/images.ts utilise ces noms pour Tiago seul. Portrait tiré de la planche heros.webp. Sources précédentes conservées. Suite : variante du GLB, puis vérifier les poses et les cadrages.

## 3. Repérage et référence animée

11 546 sommets, 8 087 triangles, 23 os. Plages de sommets identifiées par composantes dans Blender-Horde/validation-tiago/inspect.mjs. Référence rendue hors NAS dans Blender à partir des poses Three.js du jeu. Le modèle d’origine est très sombre de face. Suite : éclaircir la chemise, différencier le tablier, conserver les poids et les axes.
