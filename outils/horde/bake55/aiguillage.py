# IllustrationLab / Forge55 v1. Uniquement des scripts installés localement.
from pathlib import Path
import json, sys, runpy
work, local = map(Path, sys.argv[-2:])
nom = json.loads((work/'input.json').read_text(encoding='utf8')).get('personnage')
if nom in ('forge55-test','forge55-salle'):
    runpy.run_path(str(local/'forge55.py'),run_name='__main__')
else:
    runpy.run_path(str(local/'fabrication-personnage-avant55.py'),run_name='__main__')
