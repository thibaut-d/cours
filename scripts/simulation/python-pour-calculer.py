"""Valeurs de référence des simulateurs de la leçon « Python pour calculer ».

Écrites dans src/lib/simulateurs/references/python-pour-calculer.json par :
node scripts/verifier-code.mjs --ecrire python-pour-calculer
"""
import json
from math import cos, radians, sin


def remise(dedans, tours):
    """Valeur de x après chaque tour ; `dedans` : la ligne x = 0.0 est dans la boucle."""
    x, valeurs = 0.0, []
    for _ in range(tours):
        if dedans:
            x = 0.0
        x = x + 19.15 * 0.4
        valeurs.append(round(x, 6))
    return valeurs


def vol(vitesse_avant, dt):
    """Portée et nombre de tours de la boucle, selon la place de la ligne qui change la vitesse."""
    x, y, n = 0.0, 0.0, 0
    vx, vy = 25 * cos(radians(40)), 25 * sin(radians(40))
    while True:
        if vitesse_avant:
            vy = vy - 9.81 * dt
        x1, y1, n = x + vx * dt, y + vy * dt, n + 1
        if not vitesse_avant:
            vy = vy - 9.81 * dt
        if y1 < 0:
            return round(x + (x1 - x) * y / (y - y1), 6), n
        x, y = x1, y1


print(json.dumps({
    "remise": [{"dedans": d, "tours": n, "x": remise(d, n)} for d in (0, 1) for n in (3, 4, 5, 6)],
    "ordre": [
        {"avant": a, "dt": dt, "portee": vol(a, dt)[0], "tours": vol(a, dt)[1]}
        for a in (0, 1) for dt in (0.4, 0.2, 0.1, 0.05)
    ],
    "exacte": round(25**2 * sin(radians(80)) / 9.81, 6),
}, indent=1))
