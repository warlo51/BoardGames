"""Remplace Blender quand seules les parties numériques des scripts sont utiles (contrôles, finition). MPFB = dossier d'anatomie."""
import sys
from pathlib import Path
from unittest.mock import MagicMock
for m in ('bpy', 'bmesh', 'mathutils', 'mathutils.bvhtree'): sys.modules[m] = MagicMock()
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
