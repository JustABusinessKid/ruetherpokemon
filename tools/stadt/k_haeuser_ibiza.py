"""Lädt noise, pal und sprites aus tools/ibiza/ unter eigenen Namen, damit gleichnamige Dateien in tools/stadt/ (pal.py, noise.py)
nicht dazwischenkommen. Verwendung: `from k_haeuser_ibiza import N, P, SP`."""
import importlib.util
import sys
from pathlib import Path

_IB = Path(__file__).resolve().parents[1] / 'ibiza'


def _lade(name):
    spec = importlib.util.spec_from_file_location('ibiza_' + name, _IB / (name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


N = _lade('noise')
P = _lade('pal')
_alt = {k: sys.modules.get(k) for k in ('noise', 'pal')}
sys.modules['noise'], sys.modules['pal'] = N, P          # sprites.py holt sich beide unter diesen Namen
try:
    SP = _lade('sprites')
finally:
    for _k, _v in _alt.items():
        if _v is None: sys.modules.pop(_k, None)
        else: sys.modules[_k] = _v
