"""Valeurs de référence de la leçon « Opérateurs neuronaux, DeepONet et FNO ».

Écrites dans src/lib/simulateurs/references/operateurs-neuronaux.json par :
node scripts/verifier-code.mjs --ecrire operateurs-neuronaux

Aucun entraînement ici : operateurs-neuronaux-poids.json garde les 6 457 réglages arrondis du petit FNO (campagne 1) et
le relevé des entraînements (cinq campagnes par méthode : données et départ neufs), recopié tel quel dans "releve". Tout le
reste est calculé ici : petit FNO, solveur contre la formule de Cole et Hopf, régressions, noyau sans copies, opérations.

Problème : équation de Burgers sur un anneau de 1 m, ν = 1e-3 m²/s, de t = 0 à 3 s. Vitesses en m/s ici, en cm/s dans la leçon.
Entrées : modes 1 à K, doses normales divisées par √k, puis plus grande vitesse tirée entre 2 et 10 cm/s.
"""
import json
import os
from pathlib import Path

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np

NU, T, P2 = 1e-3, 3.0, 2 * np.pi
ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
R = lambda v, d=1: round(float(v), d) + 0.0


def solveur(u0, pas, masque=True):
    """Méthode spectrale, Runge-Kutta 4 à diffusion exacte."""
    N = u0.shape[-1]
    k = np.arange(N // 2 + 1)
    ik, dt = 1j * P2 * k, T / pas
    ik[-1] = 0
    garde = k < N / 3 if masque else np.ones(len(k), bool)
    E = np.exp(-NU * (P2 * k) ** 2 * dt / 2)
    U = np.fft.rfft(u0)

    def f(U):
        u = np.fft.irfft(U, N)
        return -dt * ik * np.fft.rfft(u * u / 2) * garde

    for _ in range(pas):
        a = f(U)
        b = f(E * (U + a / 2))
        c = f(E * U + b / 2)
        d = f(E * E * U + E * c)
        U = E * E * (U + a / 6) + E * (b + c) / 3 + d / 6
    return np.fft.irfft(U, N)


def exact(u0):
    """Cole et Hopf : u = −2ν φ′/φ, où φ suit la diffusion simple (vitesse moyenne nulle)."""
    N = u0.shape[-1]
    k = np.arange(N // 2 + 1)
    U = np.fft.rfft(u0)
    U[:, 1:] /= 1j * P2 * k[1:]
    U[:, [0, -1]] = 0
    q = np.fft.irfft(U, N)
    F = np.fft.rfft(np.exp(-(q - q.min(1, keepdims=True)) / (2 * NU))) * np.exp(-NU * (P2 * k) ** 2 * T)
    return -2 * NU * np.fft.irfft(1j * P2 * k * F, N) / np.fft.irfft(F, N)


def entrees(n, graine, K=4, A=(0.02, 0.10), N=256):
    g, x, k = np.random.default_rng(graine), np.arange(N) / N, np.arange(1, K + 1)
    ab = g.normal(size=(n, 2, K)) * k ** (-0.5)
    u = ab[:, 0] @ np.cos(P2 * np.outer(k, x)) + ab[:, 1] @ np.sin(P2 * np.outer(k, x))
    return u * (g.uniform(*A, size=n) / abs(u).max(1))[:, None]


def raffine(u, M):
    N = u.shape[-1]
    if M == N:
        return u
    U = np.fft.rfft(u)
    U[:, -1] /= 2
    return np.fft.irfft(U, M) * M / N


relative = lambda p, v: 100 * np.sqrt(((p - v) ** 2).mean(-1) / (v**2).mean(-1))
trois = lambda e, d=1: [R(q, d) for q in np.quantile(e, (0.5, 0.95, 1))]
sur = lambda u, N: u[:, :: u.shape[1] // N]

GARDE = json.loads(Path(__file__).with_name("operateurs-neuronaux-poids.json").read_text(encoding="utf8"))
code = np.array([ALPHABET.index(c) for c in GARDE["poids"]])
THETA = (64 * code[::2] + code[1::2] - 2048) / 900
W, M, COUCHES = 8, 12, 4


def fno(u, etapes=None):
    """Petit FNO ; u en m/s, sur N points. Les modes que la grille ne porte pas restent à zéro."""
    N, p = u.shape[1], 0

    def lire(*forme):
        nonlocal p
        p += int(np.prod(forme))
        return THETA[p - int(np.prod(forme)) : p].reshape(forme)

    v = 10 * u[:, :, None] * lire(1, W) + lire(1, W)
    for _ in range(COUCHES):
        r = lire(M, W, W) + 1j * lire(M, W, W)
        w, b = lire(W, W), lire(1, W)
        C = np.fft.rfft(v, axis=1) / N
        Y = np.zeros_like(C)
        m = min(M, (N + 1) // 2)
        Y[:, :m] = (C[:, :m, None] @ r[:m])[:, :, 0]
        v = np.tanh(np.fft.irfft(Y * N, N, axis=1) + v @ w + b)
        if etapes is not None:
            etapes.append(v[0])
    return (v @ lire(W, 1) + lire(1, 1))[:, :, 0] / 10


# --- Le jugement : 400 vagues, vérité par le solveur fin
u = entrees(400, 999)
vrai = solveur(sur(u, 128), 60)
sortie = {"solveur_verifie": bool(relative(vrai, sur(exact(u), 128)).max() < 0.01)}
sortie["petit"] = {str(N): trois(relative(fno(sur(u, N)), sur(vrai, N))) for N in (8, 16, 32, 64, 128)}
sortie["petit_sur_256"] = trois(relative(sur(fno(u), 128), vrai))

# --- Hors du domaine : amplitude (cm/s), modes
dehors = {}
for K in (2, 4, 8, 12):
    for A in (5, 10, 15, 20):
        x = entrees(200, 700 + K, K, (A / 100, A / 100))
        dehors[f"{A}-{K}"] = R(np.median(relative(fno(sur(x, 64)), sur(solveur(sur(x, 128), 15 + 3 * A), 64))))
sortie["dehors"] = dehors

# --- Repliement : 5 cm/s sur le mode 1, 2 cm/s sur le mode 15
x = np.arange(256) / 256
sale = (0.05 * np.sin(P2 * x) + 0.02 * np.sin(P2 * 15 * x))[None]
propre = (0.03 * np.sin(P2 * x))[None]
juste, autre = solveur(sale, 100), solveur(propre, 100)
sortie["repliement"] = {
    "meme_lecture": bool(abs(sur(sale, 16) - sur(propre, 16)).max() < 1e-12),
    "sur_16": R(relative(fno(sur(sale, 16)), sur(juste, 16))[0], 0),
    "sur_64": R(relative(fno(sur(sale, 64)), sur(juste, 64))[0], 0),
    "contre_l_autre": R(relative(fno(sur(sale, 16)), sur(autre, 16))[0]),
}

# --- Régression linéaire entre fonctions : campagne 1, 16 copies décalées
def regression(U, V, lam):
    X, Y = (np.vstack([np.roll(a, 4 * j, 1) for j in range(16)]) for a in (U, V))
    return np.linalg.solve(X.T @ X / len(X) + lam * np.eye(64), X.T @ Y / len(X))


donnees = []
for g in range(101, 106):
    d = entrees(250, g)[:200]
    donnees.append((10 * sur(d, 64), 10 * sur(solveur(sur(d, 128), 60), 64)))
u64, v64 = 10 * sur(u, 64), 10 * sur(vrai, 64)
sortie["lineaire"] = trois(relative(u64 @ regression(*donnees[0], 1e-6), v64), 0)


# --- Problème linéaire (transport à 3 cm/s et diffusion) : la régression face à des modes jamais vus
def transport(a):
    k = np.arange(a.shape[1] // 2 + 1)
    return np.fft.irfft(np.fft.rfft(a) * np.exp((-NU * (P2 * k) ** 2 - 1j * P2 * k * 0.03) * T), a.shape[1])


B = regression(donnees[0][0], transport(donnees[0][0]), 1e-8)
x8 = 10 * sur(entrees(200, 501, 8), 64)
sortie["probleme_lineaire"] = {nom: R(np.median(relative(a @ B, transport(a)))) for nom, a in (("4_modes", u64), ("8_modes", x8))}


# --- Noyau de Matérn 5/2 du duel (longueur 0,5), privé des copies tournées : cinq campagnes
def matern(a, c):
    q = 5**0.5 * np.sqrt(np.maximum(0, (a * a).sum(1)[:, None] + (c * c).sum(1) - 2 * a @ c.T) / 64) / 0.5
    return (1 + q + q * q / 3) * np.exp(-q)


sortie["noyau_sans_copies"] = [
    R(np.median(relative(matern(u64, U) @ np.linalg.solve(matern(U, U) + 1e-6 * np.eye(200), V), v64))) for U, V in donnees
]

# --- Formes fixes : garder 2K + 1 sinusoïdes de la vraie sortie
F = np.fft.rfft(vrai)
formes = {}
for K in (3, 4, 6, 8, 12):
    G = F.copy()
    G[:, K + 1 :] = 0
    formes[str(2 * K + 1)] = R(np.median(relative(np.fft.irfft(G, 128), vrai)), 2 if K > 6 else 1)
sortie["formes"] = formes

# --- Solveurs grossiers et opérations
fft = lambda N: 2.5 * N * np.log2(N)
ops = lambda N, pas: int(round(pas * (8 * fft(N) + 35 * N)))
reseau = lambda w, c, N=64, K=12: int(round(c * (2 * w * fft(N) + 8 * K * w * w + 2 * N * w * w + 12 * N * w)))
solveurs = []
for N, pas in ((16, 3), (32, 2), (32, 3), (32, 4), (32, 10), (64, 6)):
    e = relative(raffine(solveur(sur(u, N), pas, False), 128), vrai)
    solveurs.append({"N": N, "pas": pas, "erreur": trois(e, 2), "operations": ops(N, pas)})
neuf = entrees(1000, 2718)
sortie["solveur_mille_vagues_neuves"] = trois(relative(raffine(solveur(sur(neuf, 32), 3, False), 128), solveur(sur(neuf, 128), 60)), 2)
haut = entrees(200, 500, 4, (0.2, 0.2))
vh = solveur(sur(haut, 128), 75)
with np.errstate(all="ignore"):
    casse = relative(raffine(solveur(sur(haut, 32), 3, False), 128), vh)
sortie["solveurs"] = solveurs
sortie["solveur_20"] = {"3_pas_explose": bool(~(np.median(casse) < 1000)), "10_pas": R(np.median(relative(raffine(solveur(sur(haut, 32), 10, False), 128), vh)))}
fin, bon, gros, petit = ops(256, 300), ops(32, 3), reseau(16, 3), reseau(8, 4)
tours = 4000 * 20 * 3
essais = sum(reseau(w, c) for w in (8, 16) for c in (2, 3, 4))
sortie["couts"] = {
    "fin": fin, "bon": bon, "reseau": gros, "petit": petit, "donnees": 250 * fin, "apprentissage": tours * (essais + gros),
    "seuil": int(np.ceil((250 * fin + tours * (essais + gros)) / (fin - gros))),
    "seuil_selon_appels_par_tour": {str(m): int(np.ceil((250 * fin + 80000 * m * (essais + gros)) / (fin - gros))) for m in (2, 3, 4)},
    "seuil_sans_essais": int(np.ceil((250 * fin + tours * gros) / (fin - gros))),
}
sortie["reglages"] = {"petit": len(THETA), "fno": 19297, "deeponet": 91264}

# --- Simulateur : douze doses tirées une fois, solveur à 128 points et 60 pas
doses, cas = np.array(GARDE["doses"]), []
for K in (2, 4, 8, 12):
    k = np.arange(1, K + 1)
    y = (doses[:K, 0] / k**0.5) @ np.cos(P2 * np.outer(k, x)) + (doses[:K, 1] / k**0.5) @ np.sin(P2 * np.outer(k, x))
    for A in (5, 10, 15, 20):
        d = (A / 100 * y / abs(y).max())[None]
        t, p = sur(solveur(sur(d, 128), 60), 64), fno(sur(d, 64))
        cas.append({"A": A, "K": K, "erreur": R(relative(p, t)[0]), "ecart": R(100 * np.sqrt(((p - t) ** 2).mean()), 2), "vrai": [R(100 * t[0, i], 2) for i in (0, 20, 45)], "reseau": [R(100 * p[0, i], 2) for i in (0, 20, 45)]})
sortie["simulateur"] = cas
sortie["releve"] = GARDE["releve"]
print(json.dumps(sortie, ensure_ascii=False, indent=1))
