"""Valeurs de référence de la leçon « Systèmes raides et méthodes implicites ».

Écrites dans src/lib/simulateurs/references/systemes-raides.json par :
node scripts/verifier-code.mjs --ecrire systemes-raides
Vraies valeurs : exponentielle de matrice (scipy.linalg.expm). Les comptes de solve_ivp, qui peuvent changer d’une
version ou d’une machine à l’autre, ne sont gardés que sous forme de conclusions.
"""
import json

import numpy as np
from scipy.integrate import solve_ivp
from scipy.linalg import expm
from scipy.optimize import brentq

I2 = np.eye(2)
U0 = np.array([15.0, 15.0])


def matrice(c=0.1):
    return 3600 * np.array([[-240 / (c * 1e6), 200 / (c * 1e6)], [200 / 1.34e6, -200 / 1.34e6]])


def avance(m, Z):
    """Matrice qui fait passer d’un pas au suivant, pour Z = h · A (ou un nombre complexe)."""
    I = np.eye(len(Z))
    return {"euler": lambda: I + Z,
            "rk4": lambda: I + Z + Z @ Z / 2 + Z @ Z @ Z / 6 + Z @ Z @ Z @ Z / 24,
            "implicite": lambda: np.linalg.inv(I - Z),
            "trapezes": lambda: np.linalg.solve(I - Z / 2, I + Z / 2)}[m]()


def trajet(m, h, T, A=None, u0=U0):
    A = matrice() if A is None else A
    M, U = avance(m, h * A), [u0]
    for _ in range(round(T / h)):
        U.append(M @ U[-1])
    U = np.array(U)
    return U, np.array([expm(A * i * h) @ u0 for i in range(len(U))])


def facteur(m, z):
    return complex(avance(m, np.array([[z]], complex))[0, 0])


r = lambda x, n=4: [r(v, n) for v in x] if np.ndim(x) else round(float(x), n) + 0.0
A = matrice()
rapide, lente = np.sort(np.linalg.eigvals(A))
v = np.linalg.eig(A)
direction = v.eigenvectors[:, np.argmax(v.eigenvalues)]
rk_bord = brentq(lambda x: facteur("rk4", -x).real - 1, 2, 3.5)


def stable(x):
    """Six chiffres, mais trois sous 1e-6 : au-delà, un écart aussi petit dépend du processeur."""
    return float(f"{x:.6g}" if x > 1e-6 else f"{x:.3g}")


simulateur = []
for c in (0.05, 0.1, 0.2):
    for m in ("euler", "rk4", "implicite", "trapezes"):
        for minutes in (6, 12, 15, 20, 30, 60, 120):
            U, V = trajet(m, minutes / 60, 10, matrice(c))
            e = abs(U - V)[:, 0]
            simulateur.append(dict(c=c, methode=m, minutes=minutes, pire=float(f"{max(e):.6g}"), fin=stable(e[-1]),
                                   debut=[float(f"{x:.6g}") for x in U[1:5, 0] + 5]))

osc = complex(-1, np.sqrt(99))
# Écart de l’air, pas à pas, selon la méthode (première heure, puis après)
precision = {}
for m, minutes in (("euler", 1), ("euler", 3), ("euler", 6), ("euler", 12), ("implicite", 12), ("implicite", 60), ("trapezes", 60)):
    U, V = trajet(m, minutes / 60, 24)
    e = abs(U - V)
    precision[f"{m} {minutes}"] = dict(pire=r(e.max(), 2), fin=r(e[-1].max(), 3), pas=len(U) - 1)
# Écart de l’air seul, aux instants comparés dans la leçon
air = {}
for m, minutes in (("euler", 12), ("implicite", 12), ("implicite", 60)):
    U, V = trajet(m, minutes / 60, 24)
    e, n = abs(U - V)[:, 0], 60 // minutes
    air[f"{m} {minutes}"] = {"1 h": r(e[n], 2), "24 h": r(e[-1], 2)}
U10, V10 = trajet("implicite", 10, 10)

# Départ presque posé : air à 17,6 °C, murs à 20 °C
P, PV = trajet("euler", 0.5, 4, u0=np.array([12.6, 15.0]))
lent = 15 * (np.exp(10 * lente) - (1 + lente) ** 10)  # murs ; l’air en garde la part « direction »


def bdf2(h, T=10):
    U = [U0, np.linalg.solve(I2 - h * A, U0)]
    for _ in range(round(T / h) - 1):
        U.append(np.linalg.solve(3 * I2 - 2 * h * A, 4 * U[-1] - U[-2]))
    return np.array(U)


ecart2 = [float(abs(bdf2(h)[-1] - expm(10 * A) @ U0).max()) for h in (0.5, 0.25, 0.125, 0.0625)]


def angle_bdf(k):
    """Angle α du secteur stable, lu sur le bord z(θ) = somme des (1 − e^(−iθ))^j / j."""
    w = np.exp(-1j * np.linspace(1e-3, np.pi, 200001))
    z = sum((1 - w) ** j / j for j in range(1, k + 1))
    z = z[z.real < -1e-9]
    return 90.0 if len(z) == 0 else float(np.degrees(np.min(np.arctan2(abs(z.imag), -z.real))))


def racines_bdf(k):
    """Plus grande taille des racines à z = 0, sauf la racine 1 : au-delà de 1, le calcul explose même quand h → 0."""
    p = np.zeros(k + 1)
    for j in range(1, k + 1):
        q = np.poly1d([1, -1]) ** j * np.poly1d([1] + [0] * (k - j)) / j
        p[k + 1 - len(q.c):] += q.c
    s = np.roots(p)
    return float(max(abs(np.delete(s, np.argmin(abs(s - 1))))))


# Plaque rayonnante
K = 0.9 * 5.67e-8 / 4000
f = lambda T: -K * (T**4 - 293**4)
df = lambda T: -4 * K * T**3


def newton(h, u, pente, n=30):
    v, L = u, [u]
    for _ in range(n):
        v = v - (v - u - h * f(v)) / (1 - h * pente(v))
        L.append(v)
        if abs(L[-1] - L[-2]) < 1e-3:
            break
    return L


justes, figes = newton(300, 800.0, df), newton(300, 800.0, lambda v: df(800.0))
signe = newton(300, 800.0, lambda v: -df(v))
dix = 800.0  # dix pas de 30 s au lieu d’un de 300 s
for _ in range(10):
    dix = newton(30, dix, df)[-1]
plaque = solve_ivp(lambda t, T: f(T), (0, 300), [800.0], rtol=1e-11, atol=1e-11, method="DOP853").y[0, -1]

# solve_ivp : conclusions seulement
compte = {}
for T in (1, 24, 100):
    n = {m: solve_ivp(lambda t, u: A @ u, (0, T), U0, method=m, **({} if m == "RK45" else dict(jac=lambda t, u: A))).nfev
         for m in ("RK45", "Radau", "BDF", "LSODA")}
    compte[str(T)] = dict(plus_de_3=[n["RK45"] > 3 * n[m] for m in ("Radau", "BDF", "LSODA")],
                          plus_de_10=[n["RK45"] > 10 * n[m] for m in ("Radau", "BDF", "LSODA")])
sans, avec = (solve_ivp(lambda t, u: A @ u, (0, 24), U0, method="Radau", **k) for k in ({}, dict(jac=A)))
# Rapport nfev de RK45 / nfev de la méthode, sur 24 h, quand la tolérance se resserre (atol = rtol / 1000)
def rapports(rtol, T=24):
    n = {m: solve_ivp(lambda t, u: A @ u, (0, T), U0, method=m, rtol=rtol, atol=rtol / 1000,
                      **({} if m == "RK45" else dict(jac=lambda t, u: A))).nfev for m in ("RK45", "Radau", "BDF", "LSODA")}
    return np.array([n["RK45"] / n[m] for m in ("Radau", "BDF", "LSODA")])


tol = {k: rapports(k) for k in (1e-3, 1e-6, 1e-8)}
serre = dict(ecart_fond=bool(np.all(tol[1e-6] < 0.7 * tol[1e-3]) and np.all(tol[1e-8] < 0.8 * tol[1e-6])),
             radau_plus_que_rk45=bool(tol[1e-8][0] < 0.8), tous_sous_2_5=bool(np.all(tol[1e-8] < 2.5)))
pas45 = {T: 60 * T / (len(solve_ivp(lambda t, u: A @ u, (0, T), U0).t) - 1) for T in (24, 100)}  # pas moyen, en minutes

print(json.dumps(dict(
    propres=r([rapide, lente], 6), temps=dict(rapide_min=r(-60 / rapide, 2), lent_h=r(-1 / lente, 2)), rapport=r(rapide / lente, 1),
    direction=r(direction[0] / direction[1], 4),
    limites_min=dict(euler=[r(120 / -np.linalg.eigvals(matrice(c)).min(), 2) for c in (0.05, 0.1, 0.2)],
                     rk4=[r(60 * rk_bord / -np.linalg.eigvals(matrice(c)).min(), 2) for c in (0.05, 0.1, 0.2)], bord_rk4=r(rk_bord, 4)),
    facteurs={m: {str(q): r(facteur(m, rapide * q / 60).real, 3) for q in (6, 12, 15, 20, 60, 120, 600)} for m in ("euler", "rk4", "implicite", "trapezes")},
    oscillateur=dict(euler=r(brentq(lambda h: abs(facteur("euler", h * osc)) - 1, 0.001, 0.1), 5),
                     rk4=r(brentq(lambda h: abs(facteur("rk4", h * osc)) - 1, 0.2, 0.4), 4),
                     un_pas={m: r(abs(facteur(m, 0.1 * osc)), 3) for m in ("euler", "implicite", "trapezes", "rk4")}, vrai=r(np.exp(-0.1), 3)),
    precision=precision, air=air, pas_10h=dict(calcul=r(U10[-1] + 5, 2), vrai=r(V10[-1] + 5, 2)),
    pose=dict(calcul=r(P[:, 0] + 5, 1), vrai=r(PV[:, 0] + 5, 1), lent_1h=r([lent * direction[0] / direction[1], lent], 2)),
    bdf=dict(ordre2=r(np.log2(np.array(ecart2[:-1]) / ecart2[1:]), 1), ecart_1h=r(abs(bdf2(1.0)[-1] - expm(10 * A) @ U0).max(), 3),
             debut=r(bdf2(1.0)[:4, 0] + 5, 2), angles=[r(angle_bdf(k), 1) for k in range(1, 7)], zero_stable=[racines_bdf(k) <= 1 for k in range(2, 8)]),
    plaque=dict(pente=r(f(800.0), 3), derivee=r(df(800.0), 5), limite_s=r(-2 / df(800.0), 1), explicite=r(800 + 300 * f(800.0), 0), newton=r(justes, 2),
                fige=[r(figes[:4], 1), len(figes) - 1, r(figes[-1], 1)], signe=r(signe[:4], 0), vrai=r(plaque, 1), dix_pas=r(dix, 1)),
    solveurs=dict(compte=compte, njev_sans_jac=bool(sans.njev > 0), njev_avec_jac=int(avec.njev), tolerance=serre,
                  pas_moyen_rk45_18_a_24_min=[bool(18 < v < 24) for v in pas45.values()]),
    simulateur=simulateur), ensure_ascii=False, indent=1))
