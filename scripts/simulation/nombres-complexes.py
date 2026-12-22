# Valeurs de référence des simulateurs de la leçon « Nombres complexes et rotations ».
# Écrites par : node scripts/verifier-code.mjs --ecrire nombres-complexes
import json
import numpy as np
from scipy.integrate import solve_ivp


def spirale(a, b, t):
    # z′ = (a + ib)·z résolue pas à pas : ni exponentielle, ni cosinus.
    r = solve_ivp(lambda _, z: [a * z[0] - b * z[1], b * z[0] + a * z[1]], (0, t), [1, 0], method="DOP853", rtol=1e-12, atol=1e-13)
    return [round(float(v), 9) for v in r.y[:, -1]]


def produit(u, v):
    p = (2 + 1j) * complex(u, v)
    return {"u": u, "v": v, "re": p.real, "im": p.imag, "longueur": round(abs(p), 10), "angle": round(float(np.angle(p)), 10)}


instants = [0.1, 0.5, 1, 2, 3]
masse = solve_ivp(lambda _, y: [y[1], -100 * y[0] - 2 * y[1]], (0, 3), [5, 0], method="DOP853", t_eval=instants, rtol=1e-12, atol=1e-13)
s = max(np.roots([1, 2, 100]), key=lambda z: z.imag)
print(json.dumps({
    "produits": [produit(u, v) for u in (-1, 0, 1, 2) for v in (-1, 0, 1)],
    "spirales": [dict(zip(("a", "b", "t", "re", "im"), (a, b, t, *spirale(a, b, t)))) for a in (-2, -1, 0, 0.4) for b in (-10, 0, 10, 20) for t in (0.3, 1.5)],
    "racine": {"re": round(float(s.real), 10), "im": round(float(s.imag), 10)},
    "oscillateur": [{"t": t, "x": round(float(x), 9)} for t, x in zip(instants, masse.y[0])],
}, indent=1))
