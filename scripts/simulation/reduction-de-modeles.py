"""Valeurs de référence de la leçon « Réduire un modèle, POD et DMD ».

Écrites dans src/lib/simulateurs/references/reduction-de-modeles.json par :
node scripts/verifier-code.mjs --ecrire reduction-de-modeles
Autres chemins que ceux du site et des programmes de la leçon :
- matrices du mur montées avec des dérivées discrètes (Dᵀ·G·D), au lieu d’une liste de voisins ;
- une nuit complète recalculée dans la base des modes propres, sans résoudre de système à chaque pas ;
- POD : vecteurs propres de la matrice symétrique des lignes, calculés par LAPACK, au lieu de la SVD des programmes ;
- mur simple du simulateur : le même calcul ici ; le simulateur, lui, a ses propres rotations de Jacobi.

« grands » : mur au millimètre, 100 701 points, trop long à recalculer à chaque contrôle (cinq minutes de calcul environ, plus si le poste
est chargé) :
uv run --no-project --python 3.13 --with numpy==2.3.5 --with scipy==1.16.3 python scripts/simulation/reduction-de-modeles.py --complet
le recalcule et s’arrête au premier écart. Aucune durée n’est enregistrée : les temps de la leçon ont été mesurés à part.
"""
import json
import os
import sys

os.environ.setdefault("OPENBLAS_NUM_THREADS", "1")
import numpy as np
from scipy import sparse
from scipy.linalg import eigh
from scipy.sparse.linalg import splu

DT, N = 600.0, 288  # 10 min, 48 h
APPRIS = (5, 12, 30)  # vents des clichés, W/(m² K)
arrondi = lambda v, k=3: [arrondi(x, k) for x in v] if isinstance(v, (list, tuple, np.ndarray)) else float(np.round(float(v), k) + 0.0)


# --- La coupe du mur
def section(d):
    nx, ny = round(0.2 / d), round(0.5 / d)
    iso = np.zeros((nx, ny), bool)
    iso[: round(0.06 / d)] = True
    iso[:, round(0.15 / d) : round(0.25 / d)] = False
    pont = lambda n: sparse.diags_array([np.ones(n), np.ones(n)], offsets=[0, 1], shape=(n, n + 1)) / 2  # moyenne de deux voisins
    ecart = lambda n: sparse.diags_array([-np.ones(n), np.ones(n)], offsets=[0, 1], shape=(n, n + 1))
    I = lambda n: sparse.eye_array(n)
    lam, cap = np.where(iso, 0.04, 1.6).ravel(), np.where(iso, 4e4, 2e6).ravel()
    M = sparse.kron(pont(nx), pont(ny))
    C = M.T @ cap * d * d
    Gx, Gy = sparse.kron(I(nx), pont(ny)).T @ lam, sparse.kron(pont(nx), I(ny)).T @ lam
    Dx, Dy = sparse.kron(ecart(nx), I(ny + 1)), sparse.kron(I(nx + 1), ecart(ny))
    bord = np.full(ny + 1, d)
    bord[[0, -1]] = d / 2
    s, p = np.zeros(C.size), np.zeros(C.size)
    s[: ny + 1], p[-ny - 1 :] = bord, bord
    K = Dx.T @ sparse.diags_array(Gx) @ Dx + Dy.T @ sparse.diags_array(Gy) @ Dy + sparse.diags_array(8 * p)
    return dict(C=C, K=K.tocsc(), s=s, p=p, ny=ny + 1)


def pas(M, h, ext, chauffage=0.0):
    """Écarts à 20 °C, un pas après l’autre (Euler implicite)."""
    F = splu((sparse.diags_array(M["C"] / DT + h * M["s"]) + M["K"]).tocsc())
    w = np.zeros(M["C"].size)
    for e, z in zip(ext, np.broadcast_to(chauffage, len(ext))):
        w = F.solve(M["C"] / DT * w + h * e * M["s"] + 8 * z * M["p"])
        yield w


nuit = lambda M, h, ext, chauffage=0.0: np.array([0 * M["C"], *pas(M, h, ext, chauffage)]).T


def meteo(g):
    t = np.arange(1, N + 1) / 6
    m, a, ph = g.uniform(-5, 10), g.uniform(2, 6), g.uniform(0, 24)
    f = sum(g.normal(0, 1.5) * np.cos(2 * np.pi * t / p + g.uniform(0, 6.28)) for p in (11, 17, 31, 48))
    return m + a * np.cos(2 * np.pi * (t - ph) / 24) + f - 20


def tirages(graine, n):
    g = np.random.default_rng(graine)
    return [(g.uniform(5, 30), meteo(g)) for _ in range(n)]


CHOISIR, JUGER, LOT = tirages(1, 3), tirages(2026, 10), tirages(777, 1500)
ECHELON = np.full(N, -10.0)


def pod(X, p, k=12):
    """Les k premiers modes et valeurs singulières, par la matrice symétrique des lignes, et la somme de tous les carrés."""
    q = np.sqrt(p)[:, None]
    Z = q * X
    l, U = eigh(Z @ Z.T, subset_by_index=[len(p) - k, len(p) - 1])
    return U[:, ::-1] / q, np.sqrt(np.maximum(l[::-1], 0)), (Z**2).sum()


def reduit(M, V, h, ext, chauffage=0.0, centre=None, lignes=slice(None)):
    C, K, s, p = M["C"], M["K"], M["s"], M["p"]
    m = 0 * C if centre is None else centre
    Cr = V.T @ (C[:, None] * V)
    A = np.linalg.inv(Cr / DT + V.T @ (K @ V) + h * V.T @ (s[:, None] * V))
    c, sr, pr = V.T @ (K @ m + h * s * m), V.T @ s, V.T @ p
    a = [np.linalg.solve(Cr, V.T @ (C * (0 - m)))]
    for e, z in zip(ext, np.broadcast_to(chauffage, len(ext))):
        a.append(A @ (Cr @ a[-1] / DT + h * e * sr + 8 * z * pr - c))
    return m[lignes, None] + V[lignes] @ np.array(a).T


def faces(M, V, cas, chauffage=0.0, centre=None):
    """Côté pièce, modèle réduit, plusieurs nuits à la fois : (nuits, points de la face, instants)."""
    C, K, s, p, ny = M["C"], M["K"], M["s"], M["p"], M["ny"]
    m = 0 * C if centre is None else centre
    h, ext = np.array([c[0] for c in cas]), np.array([c[1] for c in cas])
    z = np.broadcast_to(chauffage, N)
    Cr, sr, pr = V.T @ (C[:, None] * V), V.T @ s, V.T @ p
    A = np.linalg.inv(Cr / DT + V.T @ (K @ V) + h[:, None, None] * (V.T @ (s[:, None] * V)))
    B, c = A @ Cr / DT, V.T @ (K @ m) + h[:, None] * (V.T @ (s * m))
    a = [np.tile(np.linalg.solve(Cr, V.T @ (C * (0 - m))), (len(h), 1))]
    for k in range(N):
        a.append(np.einsum("nij,nj->ni", B, a[-1]) + np.einsum("nij,nj->ni", A, (h * ext[:, k])[:, None] * sr + 8 * z[k] * pr - c))
    return m[-ny:, None] + V[-ny:] @ np.array(a).transpose(1, 2, 0)


def lecon_mur():
    M = section(0.01)
    C, K, s, ny = M["C"], M["K"], M["s"], M["ny"]
    face = lambda W: W[-ny:]
    appris = [nuit(M, h, ECHELON) for h in APPRIS]
    X = np.hstack(appris)
    V, sig, somme = pod(X, C)
    vrais, juges = [nuit(M, *c) for c in CHOISIR], [nuit(M, *c) for c in JUGER]
    # pire écart sur la face côté pièce, sur une liste de nuits
    pire = lambda V, cas, E, **o: float(abs(faces(M, V, cas, **o) - np.array([face(e) for e in E])).max())
    sortie = dict(points=[section(d)["C"].size for d in (0.01, 0.005, 0.001)], cliches=X.shape[1])
    sortie["sigma"] = arrondi(sig[:10] / sig[0], 4)
    sortie["perte"] = arrondi([100 * (1 - (sig[:r] ** 2).sum() / somme) for r in range(1, 8)], 4)
    sortie["choisir"] = arrondi([pire(V[:, :r], CHOISIR, vrais) for r in range(1, 11)])
    sortie["juger"] = arrondi([pire(V[:, :r], JUGER, juges) for r in range(1, 11)])
    sortie["juger_partout"] = arrondi([max(abs(reduit(M, V[:, :r], *c) - e).max() for c, e in zip(JUGER, juges)) for r in (3, 7, 10)], 2)
    sortie["face_min"] = arrondi([20 + face(e).min() for e in juges], 1)
    sortie["vents"] = arrondi([c[0] for c in JUGER], 1)
    dehors = np.array([20 + c[1] for c in JUGER])
    sortie["dehors"] = arrondi([dehors.min(), dehors.max()], 1)
    r = 1 + next(i for i, e in enumerate(sortie["choisir"]) if e <= 0.05)
    sortie["retenus"] = r

    # 1 500 nuits de plus, même tirage. Le « vrai » y est un modèle réduit à 25 modes tirés de six vents, contrôlé sur les dix nuits.
    riche = pod(np.hstack([X] + [nuit(M, h, ECHELON) for h in (8, 18, 24)]), C, 25)[0]
    assert pire(riche, JUGER, juges) < 1e-4
    lot, E = LOT, []
    for i in range(0, len(lot), 250):
        F = faces(M, riche, lot[i : i + 250])
        E.append([abs(faces(M, V[:, :k], lot[i : i + 250]) - F).max((1, 2)) for k in range(5, 10)])
    E = np.hstack(E)  # (modes 5 à 9, nuits)
    vents = np.array([c[0] for c in lot])
    sept, trois = E[2], E.reshape(5, -1, 3).max(2) <= 0.05
    assert trois[-1].all()
    gardes = 5 + np.argmax(trois, axis=0)
    froid = np.array([20 + c[1].min() for c in lot])
    tout = 20 + np.array([c[1] for c in lot])
    sortie["lot"] = dict(
        nuits=len(lot), depassent=int((sept > 0.1).sum()), pire=arrondi(sept.max()), vent_min=arrondi(vents[sept > 0.1].min(), 1),
        jusqu_a_24=int((vents <= 24.4).sum()), depassent_24=int((sept[vents <= 24.4] > 0.1).sum()), pire_24=arrondi(sept[vents <= 24.4].max()), pire_8=arrondi(E[3].max()),
        triplets=len(gardes), gardent={str(k): int((gardes == k).sum()) for k in range(5, 10)},
        dehors=arrondi([tout.min(), tout.max()], 1), vent_plus_de_26=int((vents[sept > 0.1] > 26).sum()), froid_au_moins=arrondi(froid[sept > 0.1].max(), 1), pire_nuit=int(sept.argmax()),
    )

    # conditions : froid plus dur, autre départ
    sortie["saut_moins_10"] = arrondi([pire(V[:, :7], [(h, 3 * ECHELON)], [nuit(M, h, 3 * ECHELON)]) for h in (5, 30)])
    h, ext = CHOISIR[0]
    w, G = np.full(C.size, -2.0), []
    F = splu((sparse.diags_array(C / DT + h * s) + K).tocsc())
    A, a = np.linalg.inv(np.eye(7) / DT + V[:, :7].T @ (K @ V[:, :7]) + h * V[:, :7].T @ (s[:, None] * V[:, :7])), V[:, :7].T @ (C * w)
    for e in ext:
        w, a = F.solve(C / DT * w + h * e * s), A @ (a / DT + h * e * (V[:, :7].T @ s))
        G.append(abs(V[-ny:, :7] @ a - w[-ny:]).max())
    sortie["depart_18"] = [arrondi(max(G), 2), arrondi(pire(V[:, :7], CHOISIR[:1], vrais[:1]), 2)]

    # une nuit par les modes propres de (K, C), tous gardés
    h, ext = JUGER[0]
    mu, P = eigh((K + h * sparse.diags_array(s)).toarray(), np.diag(C))
    b, z = P.T @ s * h, np.zeros(C.size)
    for e in ext:
        z = (z / DT + b * e) / (1 / DT + mu)
    sortie["ecart_modes_propres"] = bool(abs(P @ z - juges[0][:, -1]).max() < 1e-9)

    # poids, centrage : sur les nuits de choix
    demi = lambda n: np.r_[0.5, np.ones(n - 2), 0.5]
    surface = np.outer(demi(C.size // ny), demi(ny)).ravel()
    moyenne, sans_depart = X.mean(1), np.hstack([a[:, 1:] for a in appris])
    brut, sig_brut, somme_brut = pod(X + 20, C)
    centre = pod(X - moyenne[:, None], C)[0]
    m2 = sans_depart.mean(1)
    prive = pod(sans_depart - m2[:, None], C)[0]
    mesure = lambda V, **o: arrondi(pire(V, CHOISIR, vrais, **o))
    sortie["centrage"] = dict(
        brut=[mesure(brut[:, :r], centre=np.full(C.size, -20.0)) for r in (7, 8)],
        moyenne=mesure(centre[:, :7], centre=moyenne),
        moyenne_sans_depart=mesure(prive[:, :7], centre=m2),
        part_brut=arrondi(100 * sig_brut[0] ** 2 / somme_brut, 2),
    )
    U = pod(X, surface)[0][:, :7]
    sortie["poids_surface"] = mesure(U)
    # projeter C·w′ = −K·w garde la symétrie pour toute base ; diviser d’abord par C, puis projeter sans poids, la perd
    S = U.T @ (K @ U)
    Q = np.linalg.qr(U)[0]
    L = Q.T @ ((K @ Q) / C[:, None])
    ecart = lambda A: abs(A - A.T).max() / abs(A).max()
    assert ecart(S) < 1e-12 and ecart(L) > 1e-3
    sortie["dissymetrie_divisee"] = arrondi(ecart(L), 1)

    # erreurs en moyenne pondérée : projection, réduit, borne par le résidu
    total = np.sqrt(C.sum())
    norme = lambda E: np.sqrt((C[:, None] * E**2).sum(0)) / total
    projeter = lambda W, E: W @ (W.T @ (C[:, None] * E))
    bornes = {}
    for k in (4, 7, 10):
        W, o = V[:, :k], []
        for (h, e), E in zip(JUGER, juges):
            R = reduit(M, W, h, e)
            A = (K + h * sparse.diags_array(s)).tocsc()
            rho = h * e * s[:, None] - C[:, None] * np.diff(R, axis=1) / DT - A @ R[:, 1:]
            borne = np.sqrt((DT * (rho * splu(A).solve(rho)).sum(0)).sum()) / total
            o.append((norme(E - projeter(W, E)).max(), norme(R - E).max(), borne, abs(R - E).max()))
        bornes[k] = arrondi(np.max(o, axis=0)), arrondi([min(x[2] / x[1] for x in o), max(x[2] / x[1] for x in o)], 1)
    sortie["bornes"] = {str(k): dict(projection=v[0][0], reduit=v[0][1], borne=v[0][2], rapport=v[1], un_point=arrondi(v[0][3], 2)) for k, v in bornes.items()}
    rms = np.sqrt((somme - (sig[:3] ** 2).sum()) / X.shape[1]) / total
    sortie["perte_photos"] = dict(par_sigma=arrondi(rms, 4), mesure=arrondi(np.sqrt((norme(X - projeter(V[:, :3], X)) ** 2).mean()), 4))

    # rival sans photo : profils d’équilibre et modes propres
    S = np.array([splu((K + h * sparse.diags_array(s)).tocsc()).solve(h * s) for h in APPRIS]).T
    _, P = eigh((K + 15 * sparse.diags_array(s)).toarray(), np.diag(C), subset_by_index=[0, 59])
    q = np.sqrt(C)[:, None]
    base = lambda k: np.linalg.qr(q * np.c_[S, P[:, :k]])[0] / q
    sortie["modes_propres"] = {str(3 + k): arrondi([pire(base(k), CHOISIR, vrais), pire(base(k), JUGER, juges)]) for k in (4, 20, 37)}

    # hors du domaine : chauffage baissé de 4 °C huit heures par jour ; vents plus forts
    baisse = np.where(np.arange(N) % 144 < 48, -4.0, 0)
    jour = 5 * np.cos(np.arange(1, N + 1) / 72 * np.pi) - 15
    froides = [nuit(M, *c, baisse) for c in JUGER]
    sortie["chauffage"] = arrondi([pire(V[:, :k], JUGER, froides, chauffage=baisse) for k in (7, 10)], 2)
    W = pod(np.hstack([X] + [nuit(M, h, 0 * ECHELON, -4.0) for h in (5, 30)]), C)[0]
    sortie["chauffage_photographie"] = arrondi([pire(W[:, :k], JUGER, froides, chauffage=baisse) for k in (7, 10)])
    sortie["vent"] = [[h, arrondi(pire(V[:, :7], [(h, jour)], [nuit(M, h, jour)]))] for h in (20, 30, 60, 100)]
    return sortie


# --- Le mur simple du simulateur : 21 points dans l’épaisseur
def simulateur():
    d, iso = 0.01, np.arange(20) < 6
    lam, cap = np.where(iso, 0.04, 1.6), np.where(iso, 4e4, 2e6)
    C = (np.r_[cap, 0] + np.r_[0, cap]) * d / 2
    D = np.diff(np.eye(21), axis=0)
    K = D.T @ np.diag(lam / d) @ D
    K[-1, -1] += 8
    jour = np.arange(1, N + 1) / 6
    neuve = -15 - 5 * np.cos(2 * np.pi * (jour - 5) / 24)
    M = dict(C=C, K=sparse.csc_array(K), s=np.eye(21)[0], p=np.eye(21)[-1], ny=1)
    V = pod(np.hstack([nuit(M, h, ECHELON) for h in APPRIS]), C)[0]
    cas = dict(photo=(12, ECHELON, 0.0), neuve=(20, neuve, 0.0), chauffage=(20, neuve, np.where(jour % 24 < 8, -4.0, 0)))
    resultat = []
    for nom, (h, e, z) in cas.items():
        T = nuit(M, h, e, z)[-1]
        resultat.append(dict(cas=nom, mini=arrondi(20 + T.min(), 2), erreurs=arrondi([abs(reduit(M, V[:, :r], h, e, z)[-1] - T).max() for r in (1, 2, 3, 4, 6)], 4)))
    # contrôle : à l’équilibre, la chaleur traverse quatre résistances en série
    T = np.linalg.solve(K + 12 * np.diag(M["s"]), 12 * -10 * M["s"])[-1]
    serie = -10 * (1 / 8) / (1 / 12 + 0.06 / 0.04 + 0.14 / 1.6 + 1 / 8)
    assert abs(T - serie) < 1e-9
    return resultat


# --- Terme non linéaire : béton chauffant autorégulé, 201 points
def hyper():
    n, d = 200, 0.001
    iso = np.arange(n) < 60
    lam, cap = np.where(iso, 0.04, 1.6), np.where(iso, 4e4, 2e6)
    C = (np.r_[cap, 0] + np.r_[0, cap]) * d / 2
    D = np.diff(np.eye(n + 1), axis=0)
    K = D.T @ np.diag(lam / d) @ D
    K[-1, -1] += 8
    vol = (np.r_[~iso, False] * 1.0 + np.r_[False, ~iso]) * d / 2
    q = lambda w, Q: Q / (1 + np.exp((w - 4) / 1.5))  # W/m³ ; moitié à 24 °C

    def plein(h, ext, Q):
        A = np.diag(C / DT) + K
        A[0, 0] += h
        inv, w, W, F = np.linalg.inv(A), 0 * C, [0 * C], []
        for e in ext:
            F.append(vol * q(w, Q))
            b = C / DT * w + F[-1]
            b[0] += h * e
            w = inv @ b
            W.append(w)
        return np.array(W).T, np.array(F).T

    app = [plein(h, ECHELON, Q) for h in (5, 30) for Q in (400.0, 1000.0)]
    V = pod(np.hstack([a[0] for a in app]), C)[0][:, :6]
    U = np.linalg.svd(np.hstack([a[1] for a in app]), full_matrices=False)[0]

    def points(U):
        p = [int(np.argmax(abs(U[:, 0])))]
        for j in range(1, U.shape[1]):
            c = np.linalg.solve(U[p, :j], U[p, j])
            p.append(int(np.argmax(abs(U[:, j] - U[:, :j] @ c))))
        return p

    def petit(h, ext, Q, m):
        A = V.T @ (np.diag(C / DT) + K) @ V + h * np.outer(V[0], V[0])
        inv, a, T = np.linalg.inv(A), np.zeros(6), [0.0]
        p = points(U[:, :m]) if m else slice(None)
        B = V.T @ U[:, :m] @ np.linalg.inv(U[p, :m]) if m else V.T
        for e in ext:
            a = inv @ (a / DT + B @ (vol[p] * q(V[p] @ a, Q)) + h * e * V[0])
            T.append(V[-1] @ a)
        return np.array(T)

    t = np.arange(1, N + 1) / 6
    essais = [(12.0, -15 - 5 * np.cos(np.pi * (t - 5) / 12), 700.0), (22.0, -20 - 4 * np.cos(np.pi * (t - 3) / 12), 900.0), (8.0, -12 - 6 * np.cos(np.pi * (t - 8) / 12), 500.0)]
    vrais = [plein(*c)[0][-1] for c in essais]
    erreurs = {str(m): arrondi(max(abs(petit(*c, m) - v).max() for c, v in zip(essais, vrais)), 3) for m in (0, 1, 2, 4)}
    # exemple à la main
    u1, u2 = np.array([0, 1, 2, 4, 3.0]), np.array([4, 2, 1, 2, 0.0])
    p = points(np.c_[u1, u2])
    f = u1 + 2 * u2
    c = np.linalg.solve(np.c_[u1, u2][p], f[p])
    return dict(points=int((vol > 0).sum()), erreurs=erreurs, main=dict(points=[x + 1 for x in p], poids=arrondi(c), f=arrondi(np.c_[u1, u2] @ c)))


# --- DMD
def dmd():
    M = section(0.01)
    t = np.arange(1, 757) / 6
    T = 20 + nuit(M, 12, -15 + 5 * np.cos(2 * np.pi * (t - 15) / 24))
    propre = T[[51 * i + 40 for i in (0, 3, 6, 8, 11, 14, 17, 20)], 36::6]
    mu = eigh((M["K"] + 12 * sparse.diags_array(M["s"])).toarray(), np.diag(M["C"]), eigvals_only=True, subset_by_index=[0, 0])[0]

    def apprendre(Y, q, r):
        Z = np.vstack([Y[:, i : Y.shape[1] - q + 1 + i] for i in range(q)])
        U, sig, Vt = np.linalg.svd(Z[:, :-1], full_matrices=False)
        return U[:, :r], U[:, :r].T @ Z[:, 1:] @ (Vt[:r].T / sig[:r]), Z[:, -1]

    def prevoir(Y, q, r, n):
        U, A, z = apprendre(Y, q, r)
        a, o = U.T @ z, []
        for _ in range(n):
            a = A @ a
            o.append((U @ a)[-8:])
        return np.array(o).T

    rms = lambda e: float(np.sqrt((e**2).mean()))
    Y, suite = propre[:, :49], propre[:, 49:73]
    val = np.linalg.eigvals(apprendre(Y, 1, 4)[1])
    lente = min((v.real for v in val if abs(v.imag) < 1e-9), key=lambda v: v)
    sortie = dict(
        periode=arrondi(2 * np.pi / max(np.angle(val)), 1), lente=arrondi(-1 / np.log(lente), 1), lente_exacte=arrondi(1 / mu / 3600, 1),
        trois_modes=arrondi(rms(prevoir(Y, 1, 3, 24) - suite), 1), quatre_modes=arrondi(rms(prevoir(Y, 1, 4, 24) - suite), 2),
    )
    h = np.arange(73.0)
    taus = np.arange(2, 31, 1.0)
    B = np.array([np.c_[np.ones(73), np.cos(np.pi * h / 12), np.sin(np.pi * h / 12), np.exp(-h / u)] for u in taus])

    def forme(A):  # constante, période de 24 h et une décroissance : durée choisie par moindres carrés
        c = np.linalg.pinv(B[:, :49]) @ A.transpose(0, 2, 1)[:, None]
        k = ((B[:, :49] @ c - A.transpose(0, 2, 1)[:, None]) ** 2).mean((2, 3)).argmin(1)
        return np.array([(B[j, 49:] @ c[i, j]).T for i, j in enumerate(k)])

    def lot(Y, q, rangs, n):  # mêmes calculs que prevoir, pour beaucoup de tirages à la fois ; les prévisions, et la petite matrice
        Z = np.concatenate([Y[:, :, i : Y.shape[2] - q + 1 + i] for i in range(q)], axis=1)
        U, sig, Vt = np.linalg.svd(Z[:, :, :-1], full_matrices=False)
        r = max(rangs)
        U, G = U[:, :, :r], U[:, :, :r].transpose(0, 2, 1) @ Z[:, :, 1:] @ (Vt[:, :r].transpose(0, 2, 1) / sig[:, None, :r])
        o, d = {}, U.transpose(0, 2, 1) @ Z[:, :, -1:]
        for k in rangs:
            a, p = d[:, :k], []
            for _ in range(n):
                a = G[:, :k, :k] @ a
                p.append((U[:, -8:, :k] @ a)[:, :, 0])
            o[k] = np.array(p).transpose(1, 2, 0)
        return o, G

    ecarts = lambda P, V: np.sqrt(((P - V) ** 2).mean((1, 2)))
    n = 1000
    tir = np.random.default_rng(2026).normal(size=(n, 8, 49))
    empile = lambda Y, q: np.vstack([Y[:, i : Y.shape[1] - q + i] for i in range(q)])
    haut = lambda q: np.median([np.linalg.norm(empile(0.1 * b, q), 2) for b in tir[:100]])
    sortie["quatrieme"] = {str(q): arrondi([np.linalg.svd(empile(Y, q), compute_uv=False)[3], haut(q)], 1) for q in (1, 12)}
    assert max(abs(lot(Y[None], q, (3, 4), 24)[0][4][0] - prevoir(Y, q, 4, 24)).max() for q in (1, 12)) < 1e-6
    for bruit in (0.1, 0.3):
        A = Y + bruit * tir
        essais, finales = [], {}
        for q in (1, 6, 12):
            o, _ = lot(A[:, :, :37], q, (3, 4, 5), 12)
            essais += [ecarts(o[k], A[:, :, 37:]) for k in (3, 4, 5)]
            finales[q], G = lot(A, q, (3, 4, 5), 24)
            if q == 1:
                tourne = np.array([abs(np.linalg.eigvals(g[:4, :4]).imag).max() > 1e-9 for g in G])
        bilans = np.array([ecarts(finales[q][k], suite) for q in (1, 6, 12) for k in (3, 4, 5)])
        choisie = bilans[np.argmin(essais, axis=0), np.arange(n)]
        hier = ecarts(A[:, :, -24:], suite)
        m = arrondi([np.median(v) for v in (bilans[1], bilans[7], choisie, hier, ecarts(forme(A), suite))], 2)
        part = lambda v: int(round(100 * v.mean()))
        sortie[f"bruit_{bruit}"] = dict(zip(("simple", "douze", "choisie", "hier", "forme"), m)) | dict(gagne=part(choisie < hier), gagne_fixe=part(bilans[7] < hier), sans_periode=part(~tourne))
    return sortie


# --- Un front qui avance, et le thermostat
def front():
    x = (np.arange(240) + 0.5) * 0.05
    X = np.array([10.0 * ((x > 1 + 0.1 * k) & (x < 4 + 0.1 * k)) for k in range(71)]).T
    U, sig, Vt = np.linalg.svd(X, full_matrices=False)
    part = np.cumsum(sig**2) / (sig**2).sum()
    reste = lambda r: arrondi(np.sqrt(((X - U[:, :r] * sig[:r] @ Vt[:r]) ** 2).mean()), 2)
    suivi = np.array([np.roll(X[:, k], -2 * k) for k in range(71)]).T
    neuf = 10.0 * ((x > 8.5) & (x < 11.5))
    P = neuf - U[:, :71] @ (U[:, :71].T @ neuf)
    return dict(pour_99=int(1 + np.argmax(part >= 0.99)), pour_9999=int(1 + np.argmax(part >= 0.9999)), reste_7=reste(7), reste_40=reste(40),
                pire_7=arrondi(abs(X - U[:, :7] * sig[:7] @ Vt[:7]).max(), 1), suivi=int(np.linalg.matrix_rank(suivi)), plus_loin=arrondi(abs(P).max(), 1), sigma=arrondi(sig[:10] / sig[0], 3))


def thermostat():
    T = [35 - 20 * np.exp(-0.05 * k) for k in range(6)]
    a, b = np.polyfit(T[:-1], T[1:], 1)
    f = T[0]
    for _ in range(20):
        f = a * f + b
    return dict(a=arrondi(a), b=arrondi(b), vers=arrondi(b / (1 - a), 1), a_10h=arrondi(f, 1), coupe=arrondi(10 * np.log(20 / 15), 1), lectures=arrondi(T, 1))


PIRE = 1061  # dans LOT, la nuit où 7 modes se trompent le plus sur la face
GRANDS = dict(
    points=100701, choisir=[0.397, 0.046, 0.012], juger=[0.576, 0.073, 0.018], grilles_juger=[0.087, 0.033], juger_partout=[5.2, 0.8, 0.2], pire_partout_ou=[0, 10],
    pire_nuit_du_lot=[1.184, 0.13, 0.034], grilles_pire_nuit_du_lot=[0.09, 0.035], sigma=[1.0, 0.0988, 0.041, 0.0115, 0.0059, 0.0023, 0.0011],
)


def grands():
    """Mur au millimètre : photos comprimées au fil de l’eau, pour tenir dans 1 Go."""
    M, grilles = section(0.001), [section(0.01), section(0.005)]
    C, ny = M["C"], M["ny"]
    q = np.sqrt(C)
    U, sig = np.zeros((C.size, 0)), np.zeros(0)
    for h in APPRIS:
        bloc = []
        for w in pas(M, h, ECHELON):
            bloc.append(q * w)
            if len(bloc) == 48:
                Z, bloc = np.c_[U * sig, np.array(bloc).T], []
                l, P = np.linalg.eigh(Z.T @ Z)
                garde = np.argsort(-l)[:40]
                garde = garde[l[garde] > 1e-13 * l.max()]
                sig = np.sqrt(l[garde])
                U = Z @ P[:, garde] / sig
    V = np.linalg.qr(U[:, :10])[0] / q[:, None]
    K0, K1, s = V.T @ (M["K"] @ V), V.T @ (M["s"][:, None] * V), V.T @ M["s"]
    sortie = dict(points=int(C.size))
    for nom, cas in (("choisir", CHOISIR), ("juger", JUGER), ("pire_nuit_du_lot", [LOT[PIRE]])):
        E, E2, g, ou = np.zeros(3), np.zeros(3), np.zeros(2), None
        for h, ext in cas:
            petits = []
            for r in (3, 7, 10):
                A, a = np.linalg.inv(np.eye(r) / DT + K0[:r, :r] + h * K1[:r, :r]), [np.zeros(r)]
                for e in ext:
                    a.append(A @ (a[-1] / DT + h * e * s[:r]))
                petits.append(a[1:])
            for i, (w, *v) in enumerate(zip(pas(M, h, ext), *(pas(m, h, ext) for m in grilles))):
                g = np.maximum(g, [abs(u[-m["ny"] :] - w[-ny:][:: 500 // (m["ny"] - 1)]).max() for m, u in zip(grilles, v)])
                for j, r in enumerate((3, 7, 10)):
                    d = abs(V[:, :r] @ petits[j][i] - w)
                    if j == 1 and d.max() > E2[1]:
                        ou = [int(d.argmax() // ny), 10 * (i + 1)]  # profondeur en mm, minutes
                    E[j], E2[j] = max(E[j], d[-ny:].max()), max(E2[j], d.max())
        sortie[nom] = arrondi(E)
        if nom != "choisir":
            sortie["grilles_" + nom] = arrondi(g)
        if nom == "juger":
            sortie["juger_partout"], sortie["pire_partout_ou"] = arrondi(E2, 1), ou
    return sortie | dict(sigma=arrondi(sig[:7] / sig[0], 4))


if __name__ == "__main__":
    if "--complet" in sys.argv:
        obtenu = grands()
        print(json.dumps(obtenu))
        assert obtenu == GRANDS, "écart avec les valeurs notées"
    else:
        print(json.dumps(dict(mur=lecon_mur(), simulateur=simulateur(), hyper=hyper(), dmd=dmd(), front=front(), thermostat=thermostat(), grands=GRANDS), indent=1))
