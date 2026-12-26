# Nombres de la leçon « Construire un jumeau numérique ». Sortie : JSON, comparé au caractère près par verifier-code.
# Maison de « Jumeaux numériques » : C = 400 Wh/K (à 5 % près d'une maison à l'autre), G = 40 W/K, chauffage de 0 à 1 200 W, 60 W de chaleur ignorée.
# Un hiver : 212 jours. Le jour j va de 22 h à 22 h. Le régulateur connaît la puissance demandée, pas la chaleur livrée. Tout est fabriqué.
# Réglages choisis à part, sur d'autres maisons : « <ce fichier> regler » écrit REGLAGES ; ici, on juge.
# « <ce fichier> verifier » ajoute à REGLAGES deux calculs trop longs pour ici, faits après la relecture : 20 000 maisons neuves, et le modèle à deux températures réglé de nouveau.
import functools
import json
import math
import os
import pathlib
import sys

os.environ["OPENBLAS_NUM_THREADS"] = "1"
import numpy as np

C0, G0, PLEIN, SAISON = 400.0, 40.0, 1200.0, 212
SW, SV, CHALEUR = 0.1, 0.2, 60.0  # secousse d'une heure et thermomètre (°C), chaleur ignorée (W) : écarts types
PANNE_W = 1000.0  # 25 °C d'écart × 40 W/K : en dessous, on ne tient plus 20 °C par −5 °C dehors
CAUSES = ("saine", "usure", "franche", "fuite", "capteur", "fenetre")
PARTS = (60, 12, 4, 8, 8, 8)  # pour cent, inventés
COUT = {"visite": 150, "reparation": 300, "panne": 1500, "delai_jours": 14, "visible_W": 1150}  # inventés
REGLAGES = pathlib.Path(__file__).with_name("projet-jumeau-numerique-reglages.json") if "__file__" in globals() else pathlib.Path("scripts/simulation/projet-jumeau-numerique-reglages.json")


def arrondi(v, d=1):
    if isinstance(v, (list, tuple, np.ndarray)):
        return [arrondi(w, d) for w in v]
    return round(float(v) + 1e-9, d) + 0.0


# --- Le monde
def meteo(rng, n):
    e, x = rng.standard_normal((SAISON, n)), np.empty((SAISON, n))
    x[0] = e[0]
    for i in range(1, SAISON):
        x[i] = 0.8 * x[i - 1] + 0.6 * e[i]
    return np.clip(5 + 3 * x, -5, 12)


def relance(T, Te):
    b = PLEIN / G0
    return np.clip(-C0 / G0 * np.log(np.maximum((Te + b + (T - Te) * np.exp(-9 * G0 / C0) - 20) / b, 1e-9)), 0, 9)


def population(n):
    return np.repeat(np.arange(6), [p * n // 100 for p in PARTS])


def deux_masses(taille=1.0):
    """Air et mur de « Observabilité et filtre de Kalman », pas exact d'une heure. taille : les deux réserves de chaleur multipliées."""
    Ca, Cm, U = 100 / 3.6, 1340 / 3.6, 200.0
    A = np.array([[-(G0 + U) / Ca, U / Ca], [U / Cm, -U / Cm]])
    x = 1 / np.asarray(taille, float)
    e = lambda M: M.reshape(2, 2, *([1] * x.ndim))
    terme = np.eye(2)
    F = somme = e(terme) * np.ones(x.shape)
    for k in range(1, 90):  # e^A et (e^A − I)/A par leurs séries
        terme = terme @ A / k
        F, somme = F + e(terme) * x**k, somme + e(terme) / (k + 1) * x**k
    return F, somme[:, 0] * x / Ca


def monde(genre, graine, deux=False, forme=1, froid=0.0):
    """froid : part de puissance perdue par degré de moins dehors (puissance nominale à 5 °C)."""
    rng, n = np.random.default_rng(graine), len(genre)
    Te = meteo(rng, n)
    C = C0 * np.clip(1 + 0.05 * rng.standard_normal(n), 0.8, 1.2)
    v, d0 = 10 ** rng.random(n), rng.integers(20, 150, n)  # usure de 1 à 10 W par jour, dès le jour d0
    t = np.arange(SAISON)[:, None]
    age = np.maximum(0, t - d0)
    perte = v * age if forme == 1 else 200 * (age * v / 200) ** forme  # forme 2 : elle accélère, même date de panne
    P = np.where(genre == 1, np.maximum(PLEIN - perte, 0), np.where((genre == 2) & (t >= d0), 0.0, PLEIN))
    G = G0 + np.where(genre == 3, (4 + 12 * rng.random(n)) * t / 365, 0.0)
    debut, duree = rng.integers(20, 180, n), rng.integers(5, 16, n)
    G = G + np.where((genre == 5) & (t >= debut) & (t < debut + duree), 15.0, 0.0)
    signe = rng.choice([-1, 1], n)
    biais = np.where(genre == 4, 0.005 * signe * t, 0.0)
    w = CHALEUR * rng.standard_normal((SAISON, n))
    T = M = np.full(n, 20.0)
    z = T + SV * rng.standard_normal(n)
    Z, D, R = np.empty((SAISON, 25, n)), np.empty((SAISON, 24, n)), np.empty((SAISON, n))
    F, b = deux_masses(C / C0)
    for j in range(SAISON):
        R[j], Z[j, 0] = relance(z, Te[j]), z
        garde = np.exp(-G[j] / C)
        for h in range(24):
            dem = PLEIN * np.clip(R[j] - (8 - h), 0, 1) if h < 9 else np.clip(G0 * (20 - Te[j]) + 200 * (20 - z), 0, PLEIN)
            q = dem * P[j] / PLEIN * (1 + froid * (Te[j] - 5)) + w[j]
            if deux:
                a, m = T - Te[j], M - Te[j]
                q = q - (G[j] - G0) * a  # fuite ou fenêtre, tenue sur l'heure
                T, M = Te[j] + F[0, 0] * a + F[0, 1] * m + b[0] * q, Te[j] + F[1, 0] * a + F[1, 1] * m + b[1] * q
            else:
                eq = Te[j] + q / G[j]
                T = eq + (T - eq) * garde
            T = T + SW * rng.standard_normal(n)
            z = T + biais[j] + SV * rng.standard_normal(n)
            Z[j, h + 1], D[j, h] = z, dem
    use = (P < PANNE_W).any(0) & (genre == 1)
    jour = np.where(use, (P < PANNE_W).argmax(0), np.where(genre == 2, d0, 999))
    return {"Te": Te, "Z": Z, "D": D, "R": R, "P": P, "G": G, "panne": jour, "v": v, "d0": d0, "genre": genre, "signe": signe}


# --- L'essai de la nuit : dix relevés, trois inconnues (départ, chaleur inexpliquée w, puissance à fond P)
def covariance(t, sv=SV):
    """Bruit du thermomètre et secousses de la pièce, amorties en C ÷ G = 10 h."""
    k = G0 / C0
    var = SW**2 * (1 - np.exp(-2 * k * t)) / (1 - math.exp(-2 * k))
    return sv**2 * np.eye(len(t)) + np.exp(-k * np.abs(t[:, None] - t)) * np.minimum.outer(var, var)


def colonnes(t, r):
    """Réponses de l'air : départ de 1 °C, 1 W toute la nuit, 1 W pendant les r dernières heures."""
    e = np.exp(-t * G0 / C0)
    return e, (1 - e) / G0, (1 - np.exp(-np.maximum(0, t - (9 - r)) * G0 / C0)) / G0


A_PRIORI = np.diag([0.0, 1 / 200.0**2, 1e-9])  # w : 200 W d'écart type avant de lire ; sans effet sensible, sauf chauffage toute la nuit


def inverse3(M):
    """Inverse d'une matrice 3 × 3 par les cofacteurs, sans bibliothèque."""
    a, b, c, d, e, f = M[..., 0, 0], M[..., 0, 1], M[..., 0, 2], M[..., 1, 1], M[..., 1, 2], M[..., 2, 2]
    x = [d * f - e * e, c * e - b * f, b * e - c * d, a * f - c * c, b * c - a * e, a * d - b * b]
    det = a * x[0] + b * x[1] + c * x[2]
    return np.stack([np.stack([x[0], x[1], x[2]], -1), np.stack([x[1], x[3], x[4]], -1), np.stack([x[2], x[4], x[5]], -1)], -2) / det[..., None, None]


def nuits(W):
    """Par nuit et par maison : P et w (W), et le reste de l'ajustement (°C). Seule la colonne de P change d'une nuit à l'autre."""
    t = np.arange(10.0)
    e, a, _ = colonnes(t, 0.0)
    M = np.linalg.inv(covariance(t))
    b = [colonnes(h, W["R"])[2] for h in t]
    y = [W["Z"][:, i] - W["Te"] for i in range(10)]
    somme = lambda u, v: sum(u[i] * v[i] for i in range(10))
    Me, Ma, Mb = M @ e, M @ a, [somme(M[i], b) for i in range(10)]
    un = np.ones(W["R"].shape)
    X = np.stack([np.stack(l, -1) for l in ((un * (e @ Me), un * (e @ Ma), somme(Me, b)), (un * (e @ Ma), un * (a @ Ma), somme(Ma, b)), (somme(Me, b), somme(Ma, b), somme(b, Mb)))], -2)
    V, c = inverse3(X + A_PRIORI), (somme(Me, y), somme(Ma, y), somme(Mb, y))
    T0, w, P = (sum(V[..., k, i] * c[i] for i in range(3)) for k in range(3))
    reste = np.sqrt(sum((y[i] - T0 * e[i] - w * a[i] - P * b[i]) ** 2 for i in range(10)) / 10)
    return P, w, reste


def nuits_deux(W):
    """L'essai avec le modèle à air et mur, supposé connu : quatre inconnues (air, mur, w, P). P seulement."""
    F, b = deux_masses()
    k, S, Ss, puis = np.zeros((10, 3)), np.zeros((2, 2)), [], [np.eye(2)]
    for i in range(10):
        Ss.append(S)
        S = F @ S @ F.T + np.diag([SW**2, 0.0])
        puis.append(puis[-1] @ F)
    g = [float((puis[i] @ b)[0]) for i in range(9)]  # air, i heures après une heure à 1 W
    V = SV**2 * np.eye(10)
    for i in range(10):
        k[i] = puis[i][0, 0], puis[i][0, 1], sum(g[:i])
        for j in range(i + 1):
            V[i, j] += (puis[i - j] @ Ss[j])[0, 0]
            V[j, i] = V[i, j]
    M = np.linalg.inv(V)
    M = M - M @ k @ inverse3(k.T @ M @ k + np.diag([0.0, 0.0, 1 / 200.0**2])) @ k.T @ M  # les trois premières inconnues, éliminées
    part = W["D"][:, :9] / PLEIN
    c = [np.zeros(W["R"].shape)] + [sum(part[:, h] * g[i - 1 - h] for h in range(i)) for i in range(1, 10)]
    y = [W["Z"][:, i] - W["Te"] for i in range(10)]
    Mc = [sum(M[i, j] * c[j] for j in range(10)) for i in range(10)]
    return sum(Mc[i] * y[i] for i in range(10)) / (sum(Mc[i] * c[i] for i in range(10)) + 1e-9)


@functools.lru_cache(None)
def ecart_nuit(r=3.52, pas=1.0, sv=SV):
    """Écart type de P sur une nuit, par le calcul ; r heures de chauffe à fond."""
    t = np.arange(0, 9 + 1e-9, pas)
    X = np.stack([np.broadcast_to(c, t.shape) for c in colonnes(t, r)], -1)
    return math.sqrt(inverse3(X.T @ np.linalg.inv(covariance(t, sv)) @ X + A_PRIORI)[2, 2])


# --- Les règles
def moyenne(x, N):
    c = np.concatenate([np.zeros((1, x.shape[1])), np.cumsum(x, 0)])
    i = np.arange(1, len(x) + 1)
    k = np.maximum(0, i - N)
    return (c[i] - c[k]) / (i - k)[:, None]


def filtre(y, q):
    """État [P, v], v en W perdus par jour ; F = [1 −1 ; 0 1], H = [1 0], une mesure par nuit."""
    n = y.shape[1]
    P, v, a, b, c = np.full(n, PLEIN), np.zeros(n), np.full(n, 900.0), np.zeros(n), np.full(n, 0.25)
    o = np.empty((5, *y.shape))
    for j in range(len(y)):
        P, a, b, c = P - v, a - 2 * b + c + 4.0, b - c, c + q * q
        S = a + 51.0**2
        k1, k2, nu = a / S, b / S, y[j] - P
        P, v, a, b, c = P + k1 * nu, v + k2 * nu, a * (1 - k1), b * (1 - k1), c - k2 * b
        o[:, j] = P, v, a, b, c
    return o


def droite(y, N):
    A, B, t = np.full(y.shape, PLEIN), np.zeros(y.shape), np.arange(N) - (N - 1) / 2
    for j in range(N - 1, len(y)):
        w = y[j - N + 1 : j + 1]
        B[j] = (t[:, None] * w).sum(0) / (t * t).sum()
        A[j] = w.mean(0) + B[j] * (N - 1) / 2
    return A, B


ESSAIS = {
    "visite": [(d,) for d in range(35, 216, 20)],
    "matin": [(N, x) for N in (7, 14) for x in (0.5, 0.75, 1.0, 1.5, 2.0)],
    "bilan": [(x,) for x in (3, 4, 5, 6, 7, 8, 10, 12, 15, 20)],
    "moyenne": [(N, s) for N in (7, 14) for s in (1080, 1100, 1120, 1140, 1160)],
    "droite": [(N, L) for N in (30, 45) for L in (15, 30, 45, 60, 90)],
    "filtre": [(q, L) for q in (0.2, 0.3) for L in (30, 45, 60, 75, 90)],
    "compteur": [(N, s) for N in (3, 7) for s in (1100, 1120, 1140, 1150, 1160)],
}


def octobre(y):
    """Chaque maison est comparée à ses vingt premières nuits, supposées saines."""
    return y / y[:20].mean(0) * PLEIN


def preparer(W, graine):
    P, w, reste = nuits(W)
    rng, forme = np.random.default_rng(graine), W["P"].shape
    e = 24 * (W["Z"][:, 1:].mean(1) - W["Te"])
    H = moyenne(W["D"].sum(1), 30) / moyenne(e, 30)
    c = W["P"] * (1 + 0.03 * rng.standard_normal(forme[1])) * (1 + 0.02 * rng.standard_normal(forme))
    return {"P": P, "w": w, "reste": reste, "y": octobre(P), "T7": W["Z"][:, 9], "H": H / H[29], "compteur": octobre(c)}


def sonne(nom, r, d):
    if nom == "visite":
        return np.broadcast_to(np.arange(SAISON)[:, None] == r[0] - COUT["delai_jours"], d["y"].shape)
    if nom == "matin":
        return moyenne(d["T7"], r[0]) < 20 - r[1]
    if nom == "bilan":
        return d["H"] > 1 + r[0] / 100
    if nom in ("moyenne", "compteur"):
        return moyenne(d["y" if nom == "moyenne" else nom], r[0]) < r[1]
    P, v = droite(d["y"], r[0]) if nom == "droite" else filtre(d["y"], r[0])[:2]
    return P + r[1] * (np.minimum(v, 0) if nom == "droite" else -v) < PANNE_W


def juger(W, s, visite=None, delai=None):
    """Visite 14 jours après l'alarme. Elle répare si la perte est visible ; sinon elle est inutile, et la veille reprend."""
    visite, delai = visite or COUT["visite"], delai or COUT["delai_jours"]
    n = s.shape[1]
    cout, prevue, fini, alarme, utile, fausses = np.zeros(n), np.full(n, 999), np.zeros(n, bool), np.full(n, 999), np.zeros(n, bool), np.zeros(n, int)
    for j in range(SAISON):
        p = (W["panne"] == j) & ~fini
        cout[p] += COUT["panne"]
        fini |= p
        vis = (prevue == j) & ~fini
        ok = vis & (W["P"][j] < COUT["visible_W"])
        cout[vis] += visite
        cout[ok] += COUT["reparation"]
        utile |= ok
        fini |= ok
        fausses += vis & ~ok
        prevue[vis] = 999
        if j >= 20:
            a = s[j] & ~fini & (prevue == 999)
            prevue[a], alarme[a] = j + delai, j
    cout[(W["genre"] == 1) & ~fini & (W["P"][-1] < COUT["visible_W"])] += COUT["reparation"]  # au printemps
    return {"cout": cout, "alarme": alarme, "utile": utile, "fausses": fausses}


def resume(W, r):
    g, use = W["genre"], (W["genre"] == 1) & (W["panne"] < 999)
    franche, n = W["genre"] == 2, len(W["genre"])
    ok = use & r["utile"]
    avance = np.sort((W["panne"] - r["alarme"])[ok])
    q = lambda p: int(avance[int(p * (len(avance) - 1))]) if len(avance) else None
    return {"cout": arrondi(r["cout"].mean(), 0), "marge95": arrondi(1.96 * r["cout"].std() / math.sqrt(n), 0), "pannes_usure": int(use.sum()), "evitees": int(ok.sum()), "evitees_pour_cent": arrondi(100 * ok.sum() / use.sum(), 0), "tard": int((use & ~r["utile"] & (r["alarme"] < 999)).sum()), "muettes": int((use & (r["alarme"] == 999)).sum()),
            "franches": int(franche.sum()), "franches_evitees": int((franche & r["utile"]).sum()), "avance_10_50_90": [q(0.1), q(0.5), q(0.9)], "visites_utiles": int(r["utile"].sum()), "fausses_visites": int(r["fausses"].sum()), "utiles_par_cause": {c: int(r["utile"][g == k].sum()) for k, c in enumerate(CAUSES)}, "fausses_par_cause": {c: int(r["fausses"][g == k].sum()) for k, c in enumerate(CAUSES)}}


def regler():
    W = monde(population(2000), 2026)
    d, sortie = preparer(W, 12026), {"version": 1, "graines": {"reglage": 2026, "jugement": 2028}, "maisons": {"reglage": 2000, "jugement": 2000}, "couts": COUT, "parts_pour_cent": dict(zip(CAUSES, PARTS)),
                                     "critere": {"pannes_usure_evitees_pour_cent_min": 67, "fausses_visites_pour_100_maisons_max": 5, "cout": "sous celui de la meilleure regle plus simple, au-dela de la marge a 95 % ; sinon garder la plus simple"}, "choisi": {}, "essais": {}}
    for nom, grille in ESSAIS.items():
        notes = [juger(W, sonne(nom, r, d))["cout"].mean() for r in grille]
        sortie["choisi"][nom] = list(grille[int(np.argmin(notes))])
        sortie["essais"][nom] = {" ; ".join(map(str, r)): arrondi(v) for r, v in zip(grille, notes)}
    sortie["seuil_gardien"] = next(x / 2 for x in range(6, 40) if gardien(W, x / 2)["fausses_pour_100_hivers_sains"] <= 5)  # au plus 5 fausses alarmes pour 100 hivers sains
    sortie["graine_simulateur"] = graine_typique()
    REGLAGES.write_text(json.dumps(sortie, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")


DEUX = [(N, s) for N in (7, 14) for s in (1040, 1060, 1080, 1100, 1120, 1140, 1160)]


def verifier():
    """Après la relecture. Réglages et critère inchangés ; maisons jamais vues (graines 5001 à 5010, 6001 et 6002)."""
    tout = json.loads(REGLAGES.read_text(encoding="utf8"))
    reg, c = tout["choisi"], {k: [] for k in ("moyenne", "droite", "filtre")}
    for g in range(5001, 5011):
        W = monde(population(2000), g)
        d = preparer(W, g + 10000)
        for k in c:
            c[k].append(juger(W, sonne(k, reg[k], d))["cout"])
    c = {k: {"cout": np.concatenate(v)} for k, v in c.items()}
    neuves = {"graines": [5001, 5010], "maisons": 20000, "moyenne_moins_filtre": paire(c["moyenne"], c["filtre"]), "droite_moins_filtre": paire(c["droite"], c["filtre"]), "groupes_ou_le_filtre_gagne": int(sum(c["moyenne"]["cout"].reshape(10, -1).mean(1) > c["filtre"]["cout"].reshape(10, -1).mean(1)))}
    # Air et mur : réglage sur 6001, jugement sur 6002.
    A, B = monde(population(2000), 6001, True), monde(population(2000), 6002, True)
    a, b = octobre(nuits_deux(A)), octobre(nuits_deux(B))
    notes = [juger(A, moyenne(a, N) < s)["cout"].mean() for N, s in DEUX]
    choix = DEUX[int(np.argmin(notes))]
    saine = lambda r: arrondi(100 * r["fausses"][B["genre"] == 0].sum() / (B["genre"] == 0).sum())
    rien = juger(B, np.zeros((SAISON, 2000), bool))
    deux = {"graines": [6001, 6002], "choisi": list(choix), "notes": {f"{N} ; {s}": arrondi(v) for (N, s), v in zip(DEUX, notes)}}
    for nom, (N, s) in (("ancien_seuil", reg["moyenne"]), ("nouveau_seuil", choix)):
        r = juger(B, moyenne(b, N) < s)
        q = resume(B, r)
        deux[nom] = {k: q[k] for k in ("cout", "marge95", "pannes_usure", "evitees", "evitees_pour_cent", "avance_10_50_90", "fausses_visites", "fausses_par_cause")} | {"fausses_pour_100_saines": saine(r), "gain_contre_rien": paire(rien, r)}
    s0 = nuits_deux(B)[:, B["genre"] == 0]
    deux |= {"P_moyen": arrondi(s0.mean(), 0), "nuit_ecart_type": arrondi(s0.std(0).mean(), 0), "cout_rien": arrondi(rien["cout"].mean(), 0)}
    tout["apres_relecture"] = {"maisons_neuves": neuves, "deux_temperatures": deux}
    REGLAGES.write_text(json.dumps(tout, ensure_ascii=False, indent=1) + "\n", encoding="utf8", newline="\n")


# --- Le jugement
def paire(a, b):
    """Deux décimales : une décision ne doit pas tenir à un arrondi."""
    d = a["cout"] - b["cout"]
    return {"moyenne": arrondi(d.mean(), 2), "marge95": arrondi(1.96 * d.std(ddof=1) / math.sqrt(len(d)), 2)}


# Winkler, NREL, 2011, tableaux 5 et 6 : puissance maximale mesurée (Btu/h), ventilateur à fond, air intérieur à 21 °C, par température dehors (°F), au-dessus de −10 °C.
WINKLER = {"Fujitsu 12RLS": ((62, 22571), (47, 20600), (35, 19060), (27, 19132), (17, 16939)), "Mitsubishi FE12NA": ((59.4, 19995), (43.4, 19040), (32.6, 18289), (22.3, 16310))}


def pente_froid(points):
    """Droite des moindres carrés : pour cent de la puissance à 5 °C perdus par degré de moins."""
    x, y = np.array([(f - 32) / 1.8 - 5 for f, _ in points]), np.array([float(p) for _, p in points])
    a = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
    return 100 * a / (y.mean() - a * x.mean())


def froid(reg):
    """300 maisons saines dont la pompe faiblit avec le froid ; puis P divisé par la courbe supposée connue."""
    N, s = reg["moyenne"]
    r = {"mesures": {k: arrondi(pente_froid(v), 2) for k, v in WINKLER.items()}, "neuve_a_moins_5": {}, "cas": {}}
    for vrai in (0.0, 0.01, 0.02):
        W = monde(np.zeros(300, int), 2034, froid=vrai)
        P, _, reste = nuits(W)
        r["neuve_a_moins_5"][str(vrai)] = arrondi(PLEIN * (1 - 10 * vrai), 0)
        g = moyenne(reste, 7)[6:]
        cas = {"reste_max": arrondi(g.max(), 2)}
        for corr in (0.0, 0.01, 0.02):
            y = octobre(P / (1 + corr * (W["Te"] - 5)))
            cas[f"corrige_{corr}"] = arrondi(100 * juger(W, moyenne(y, N) < s)["fausses"].sum() / 300, 0)
        r["cas"][str(vrai)] = cas
    return r


def prevision(W, d, r, q):
    """Au jour de l'alarme de la moyenne : jours restants annoncés par le filtre et par la droite, contre les vrais."""
    use = np.flatnonzero((W["panne"] < 999) & (W["genre"] == 1) & (r["alarme"] < 999))
    j = r["alarme"][use]
    vrai = (W["panne"][use] - j).astype(float)
    P, v = filtre(d["y"], q)[:2]
    annonce = np.maximum(P[j, use] - PANNE_W, 0) / np.maximum(v[j, use], 0.5)
    e = annonce - vrai
    lent = W["v"][use] < 3
    f = lambda x: arrondi(np.quantile(x, [0.1, 0.5, 0.9]), 0)
    return {"nombre": len(use), "vrai_10_50_90": f(vrai), "erreur_10_50_90": f(e), "a_moins_de_7_jours_pour_cent": arrondi(100 * (np.abs(e) <= 7).mean(), 0), "erreur_usure_lente": f(e[lent]), "erreur_usure_rapide": f(e[~lent])}


def gardien(W, seuil):
    """Panne franche : première heure où l'air est à plus de `seuil` écarts types sous la prévision, avec P = 1 200 W."""
    a, T, p = math.exp(-G0 / C0), W["Z"][0, 0].copy(), SV**2
    n, fausses, premier = len(W["panne"]), 0, np.full(len(W["panne"]), -1)
    touche = np.zeros(n, bool)
    for j in range(SAISON):
        for h in range(24):
            eq = W["Te"][j] + W["D"][j, h] / G0
            T, p = eq + (T - eq) * a, a * a * p + SW**2 + 0.15**2  # 0,15 °C : une heure de 60 W ignorés
            S = p + SV**2
            nu = W["Z"][j, h + 1] - T
            T, p = T + p / S * nu, p * (1 - p / S)
            vu = nu < -seuil * math.sqrt(S)
            apres = (W["genre"] == 2) & (j >= W["panne"])
            fausses += int((vu & (W["genre"] == 0)).sum())
            touche |= vu & (j < W["panne"])
            premier = np.where(vu & apres & (premier < 0), (j - W["panne"]) * 24 + h + 1, premier)
    x = np.sort(premier[W["genre"] == 2])
    return {"nombre": len(x), "heures_10_50_90": [int(x[int(p * (len(x) - 1))]) for p in (0.1, 0.5, 0.9)], "jamais": int((x < 0).sum()), "fausses_pour_100_hivers_sains": arrondi(100 * fausses / (W["genre"] == 0).sum(), 1),
            "maisons_touchees_sans_panne": {c: int(touche[W["genre"] == k].sum()) for k, c in enumerate(CAUSES)}}


def signatures(W, w, P):
    g, fin = W["genre"], slice(182, 212)
    s = {c: [arrondi(P[fin][:, g == k].mean(), 0), arrondi(w[fin][:, g == k].mean(), 0)] for k, c in enumerate(CAUSES) if k in (0, 3)}
    for signe, nom in ((1, "capteur_haut"), (-1, "capteur_bas")):
        m = (g == 4) & (W["signe"] == signe)
        s[nom] = [arrondi(P[fin][:, m].mean(), 0), arrondi(w[fin][:, m].mean(), 0)]
    ouverte = (W["G"] > 50) & (g == 5)
    s["fenetre_ouverte"] = [arrondi(P[ouverte].mean(), 0), arrondi(w[ouverte].mean(), 0)]
    # La maison qui perd plus : la chaleur inexpliquée grandit avec le froid ; le capteur décalé, non.
    froid = lambda m: [arrondi(w[fin][m[fin] & (W["Te"][fin] < 2)].mean(), 0), arrondi(w[fin][m[fin] & (W["Te"][fin] > 8)].mean(), 0)]
    tous = np.ones((SAISON, 1), bool)
    s["froid_puis_doux"] = {"fuite": froid(tous & (g == 3)), "capteur_bas": froid(tous & (g == 4) & (W["signe"] == -1))}
    return s


def deux_temperatures(reg):
    genre = np.repeat([0, 1], [150, 100])
    s = {}
    for nom, deux in (("une", False), ("deux", True)):
        W = monde(genre, 2031, deux)
        P, _, reste = nuits(W)
        sain = genre == 0
        r = juger(W, moyenne(octobre(P), reg["moyenne"][0]) < reg["moyenne"][1])
        Te = W["Te"][:, sain]
        pente = ((Te - Te.mean()) * P[:, sain]).mean() / Te.var()
        glisse = moyenne(reste[:, sain], 7)[6:]
        s[nom] = {"P_moyen": arrondi(P[:, sain].mean(), 0), "nuit_ecart_type": arrondi(P[:, sain].std(0).mean(), 0), "W_par_degre_dehors": arrondi(pente, 0), "fausses_visites_pour_100_saines": arrondi(100 * r["fausses"][sain].sum() / sain.sum(), 0), "reste_moyen": arrondi(reste[:, sain].mean(), 2), "reste_7_nuits_min_max": arrondi([glisse.min(), glisse.max()], 2)}
    return s


# --- Simulateur : hiver à 5 °C dehors, puissance vue chaque nuit = vraie + écart type × tirage figé
@functools.lru_cache(None)
def tirage(graine, n=SAISON):
    """Loi normale par un petit générateur entier (Park et Miller) et Box-Muller : le même dans le navigateur."""
    x, s = graine, []
    while len(s) < n:
        x = x * 48271 % 2147483647
        a = x / 2147483647
        x = x * 48271 % 2147483647
        s.append(math.sqrt(-2 * math.log(a)) * math.cos(2 * math.pi * x / 2147483647))
    return s


def simulateur(usure, bruit, pas, graine, debut=30):
    """usure : W par jour ; −1 : panne franche. Alarme : moyenne de 7 nuits sous 1 120 W, dès la 20e nuit."""
    sd, e = ecart_nuit(3.52, pas, bruit), tirage(graine)
    P = [PLEIN if j < debut else (0.0 if usure < 0 else max(0.0, PLEIN - usure * (j - debut))) for j in range(SAISON)]
    y = [p + sd * u for p, u in zip(P, e)]
    alarme = next((j for j in range(20, SAISON) if sum(y[j - 6 : j + 1]) / 7 < 1120), None)
    panne = next((j for j, p in enumerate(P) if p < PANNE_W), None)
    return {"sd": sd, "alarme": alarme, "panne": panne}


CAS = [(u, b, p) for u in (0, 2, 5, -1) for b in (0.1, 0.2, 0.5) for p in (3, 1, 0.25)]


def medianes(n=200):
    """Jour d'alarme sur n tirages : 10 %, 50 %, 90 % (999 : jamais)."""
    return {c: sorted(simulateur(*c, 3000 + k)["alarme"] or 999 for k in range(n)) for c in CAS}


def graine_typique():
    """Premier tirage dont toutes les alarmes d'usure tombent à 3 jours au plus de la médiane, sans fausse alarme à 0,1 et 0,2 °C."""
    m = {c: v[100] for c, v in medianes().items()}
    ok = lambda g: all(simulateur(*c, g)["alarme"] is None if c[0] == 0 else abs((simulateur(*c, g)["alarme"] or 999) - m[c]) <= (3 if c[0] == 5 else 6) for c in CAS if c[1] < 0.5 and c[0] >= 0)
    return next(g for g in range(2026, 9999) if ok(g))


def essais_simulateur(graine):
    s, m = [], medianes(60)
    for c in CAS:
        r = simulateur(*c, graine)
        v = m[c]
        s.append({"usure": c[0], "bruit": c[1], "pas": c[2], **r, "sd": arrondi(r["sd"]), "mediane": v[30], "fausses_sur_60": sum(x < (30 if c[0] else 999) for x in v)})
    return s


def main():
    tout = json.loads(REGLAGES.read_text(encoding="utf8"))
    reg = tout["choisi"]
    W = monde(population(2000), 2028)
    d = preparer(W, 12028)
    r = {nom: juger(W, sonne(nom, reg[nom], d)) for nom in ESSAIS}
    r["rien"] = juger(W, np.zeros((SAISON, 2000), bool))
    A = monde(np.ones(300, int), 2030, forme=2)
    da = {"y": octobre(nuits(A)[0])}
    acc = {nom: resume(A, juger(A, sonne(nom, reg[nom], da))) for nom in ("moyenne", "filtre")}
    y, sain = d["y"], W["genre"] == 0
    m = resume(W, r["moyenne"])
    evite, faux = m["evitees"], m["fausses_visites"]
    g7 = np.abs(moyenne(y, 7)[27:, sain] - PLEIN)
    delais = {str(L): {c: resume(W, juger(W, sonne("moyenne", reg["moyenne"], d), delai=L))[c] for c in ("evitees", "cout")} for L in (7, 10)}
    cher = {nom: juger(W, sonne(nom, reg[nom], d), visite=300) for nom in ("moyenne", "filtre")}
    k = int(np.flatnonzero((W["genre"] == 1) & (W["panne"] < 999) & (W["v"] > 1.8) & (W["v"] < 2.5))[0])  # dessin : première usure proche de 2 W par jour
    f = filtre(y[:, k : k + 1], reg["filtre"][0])
    sortie = {
        "tenue": {"demande_44": arrondi(44 * 15), "demande_usee": arrondi(PLEIN / 1.1, 0), "froid": [arrondi(40 * 25 * 1.1), arrondi(44 * 25)]},
        "pentes": {"avant": arrondi(-G0 * (relance_air() - 5) / C0, 2), "apres": arrondi((PLEIN - G0 * (relance_air() - 5)) / C0, 2), "air": arrondi(relance_air(), 1), "relance": arrondi(relance(20.0, 5.0), 2)},
        "nuit": {"ecart_type_calcul": arrondi(ecart_nuit(), 0), "ecart_type_monde": arrondi(d["P"][:, sain].std(0).mean(), 0), "moyenne_7_nuits": arrondi(ecart_nuit() / math.sqrt(7), 0), "avec_octobre": arrondi(math.sqrt((g7**2).mean()), 0), "dans_44_W_pour_cent": arrondi(100 * (g7 < 44).mean(), 0)},
        "reglages": reg,
        "duel": {nom: resume(W, v) for nom, v in r.items()},
        "paires": {"moyenne_moins_filtre": paire(r["moyenne"], r["filtre"]), "droite_moins_filtre": paire(r["droite"], r["filtre"]), "moyenne_moins_droite": paire(r["moyenne"], r["droite"]), "rien_moins_moyenne": paire(r["rien"], r["moyenne"]), "moyenne_moins_compteur": paire(r["moyenne"], r["compteur"]), "matin_moins_moyenne": paire(r["matin"], r["moyenne"])},
        "visite_a_300": paire(cher["moyenne"], cher["filtre"]),
        "delai_du_technicien": delais,
        "apres_relecture": tout["apres_relecture"],
        "froid": froid(reg),
        "bascule_cout_panne": arrondi(450 + 150 * (faux + m["visites_utiles"] - evite) / evite, 0),
        "prevision": prevision(W, d, r["moyenne"], reg["filtre"][0]),
        "franche": gardien(W, tout["seuil_gardien"]),
        "signatures": signatures(W, d["w"], y),
        "deux_temperatures": deux_temperatures(reg),
        "usure_qui_accelere": {nom: {c: v[c] for c in ("pannes_usure", "evitees_pour_cent", "avance_10_50_90")} for nom, v in acc.items()},
        "dessin": {"v": arrondi(W["v"][k]), "panne": int(W["panne"][k]), "nuits": arrondi(y[::3, k], 0), "filtre": arrondi(f[0, ::3, 0], 0), "vitesse": arrondi(f[1, ::3, 0], 1)},
        "simulateur": essais_simulateur(tout["graine_simulateur"]),
    }
    print(json.dumps(sortie, ensure_ascii=False, indent=1))


def relance_air():
    """Air au moment de la relance, nuit à 5 °C dehors."""
    return 5 + 15 * math.exp(-(9 - float(relance(20.0, 5.0))) * G0 / C0)


if __name__ == "__main__":
    {"regler": regler, "verifier": verifier}.get("".join(sys.argv[1:]), main)()
