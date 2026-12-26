"""Platzhalter fuer die sechs Innenraeume hinter den Tueren der Stadtkarte: leere Raeume mit einem Ausgang zurueck an die Tuer auf `stadt`.
Nur damit die Tueren der Stadt von Anfang an irgendwohin fuehren (test/ibiza-welt/zusatzkarten.test.mjs verlangt zu jedem enter eine Karte).
Die Pakete ersetzen sie mit ihrem echten Raum unter derselben Kennung (altstadt: stadt-kathedrale, stadt-museum; hafen: stadt-yacht;
nachtleben: stadt-club; laeden: stadt-laden; lokale: stadt-lokal):  python tools/ibiza/zusatz.py raum tools/<paket>/raeume.py <kennung>
Das ueberschreibt Karte, Orte und Bilder des Platzhalters; die Verzeichniszeilen stehen schon.
Neu bauen (nur noetig, solange ein Raum noch Platzhalter ist):  python tools/stadt/platzhalter.py"""
import pathlib, subprocess, sys

RAEUME = {"stadt-kathedrale": ("Kathedrale", "stone", "cream"), "stadt-museum": ("Museum im Bollwerk", "stone", "cream"), "stadt-yacht": ("Yacht", "deck", "white"),
          "stadt-club": ("Club", "darkwood", "teal"), "stadt-laden": ("Souvenirladen", "wood", "cream"), "stadt-lokal": ("Restaurant", "wood", "cream")}


def _raum(name, floor, wall):
    def bau():
        from inroom import Room, Plan
        p = Plan(12, 9); p.exit(5)
        return Room(name, str(p), floor=floor, wall=wall)
    return bau


def build(): return {k: _raum(*v) for k, v in RAEUME.items()}


if __name__ == "__main__":
    root = pathlib.Path(__file__).resolve().parent.parent.parent
    for kid in RAEUME:
        subprocess.run([sys.executable, str(root / "tools/ibiza/zusatz.py"), "raum", str(pathlib.Path(__file__).resolve()), kid], check=True, cwd=root)
