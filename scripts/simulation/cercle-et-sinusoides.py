# Valeurs de référence des simulateurs de la leçon « Du cercle à la sinusoïde ».
# Écrites par : node scripts/verifier-code.mjs --ecrire cercle-et-sinusoides
import json
import numpy as np

phases = [-np.pi / 2, -np.pi / 3, 0.0, np.pi / 3, np.pi / 2]


def position(omega, phi, t):
    # Partie réelle d’un nombre complexe qui tourne : une autre route que le cosinus du simulateur.
    return float((5 * np.exp(1j * (omega * t + phi))).real)


def sommet(omega, phi):
    # Balayage sur une demi-période autour de 0, sans utiliser la formule −φ/ω.
    t = np.arange(-round(0.5 * np.pi / omega * 1e5) - 5, round(0.5 * np.pi / omega * 1e5) + 6) * 1e-5
    return float(t[np.argmax(np.cos(omega * t + phi))])


print(json.dumps({
    "positions": [
        {"omega": w, "phi": p, "t": t, "x": round(position(w, p, t), 10)}
        for w in (5, 10, 20) for p in phases for t in (-0.4, 0, 0.3)
    ],
    "sommets": [{"omega": w, "phi": p, "t": round(sommet(w, p), 5)} for w in (5, 10, 20) for p in phases],
    "angles": [
        {"x": x, "y": y, "arctangente": round(float(np.arctan(y / x)), 10), "vrai": round(float(np.angle(complex(x, y))), 10)}
        for x in (3, -3) for y in (4, -4)
    ],
}, indent=1))
