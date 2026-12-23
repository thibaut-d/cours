"""Valeurs de référence du simulateur de la leçon « Moindres carrés et QR ».

Écrites dans src/lib/simulateurs/references/moindres-carres-et-qr.json par :
node scripts/verifier-code.mjs --ecrire moindres-carres-et-qr
Autre méthode que celle du site : factorisation QR de Householder (NumPy), et non les formules avec les moyennes.
"""
import json

import numpy as np

sortie = []
for n in (11, 101):
    for place in (0, 5, 8, 10):
        for ecart in (0, -3, -6):
            t = np.linspace(0, 10, n)
            k = int(np.argmin(np.abs(t - place)))
            y = 20 - t
            y[k] += ecart
            A = np.column_stack([np.ones(n), t])
            Q, R = np.linalg.qr(A)
            theta = np.linalg.solve(R, Q.T @ y)
            r = y - A @ theta
            assert np.abs(A.T @ r).max() < 1e-9  # résidu perpendiculaire aux colonnes
            a, b, faux, bons = (round(float(v), 8) + 0.0 for v in (*theta, r[k], np.abs(np.delete(r, k)).max()))
            sortie.append(dict(n=n, place=place, ecart=ecart, a=a, b=b, faux=faux, bons=bons))
print(json.dumps(sortie, indent=1))
