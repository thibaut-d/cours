"""Valeurs de référence de la leçon « Mécanique des fluides », et sillages dessinés par son simulateur.

Écrites dans src/lib/simulateurs/references/mecanique-des-fluides.json par :
node scripts/verifier-code.mjs --ecrire mecanique-des-fluides
Vitesses (v1 ; v2) sur les faces des cases, pression au centre : grille décalée. Transport et frottement centrés, d’ordre 2.
Sillage : tout est compté avec D (côté du carré) et U (vitesse d’arrivée) ; canal de 16 D × 8 D, parois du canal sans
frottement, 6 cases par D, méthode de Heun, une projection exacte après chaque évaluation.
Option --complet : seuil sur quatre grilles et deux canaux, calcul long, cavité plus fine (sortie d’erreur ; JSON inchangé).
"""
import json
import sys

import numpy as np

COMPLET = "--complet" in sys.argv
R = np.roll


def modes(n, bout=1.0):
    """Valeurs et vecteurs propres de la matrice (2 sur la diagonale, −1 à côté) aux bouts isolés ; `bout` : dernier terme."""
    return np.linalg.eigh(np.diag(np.r_[1, 2 * np.ones(n - 2), bout]) - np.eye(n, k=1) - np.eye(n, k=-1))


# ——— Case périodique : tourbillons de Taylor et Green, emportés à la vitesse (V ; V) ———
def pas_periodique(a, b, h, dt, nu, poids, transport=True):
    c, d, k = (a + R(a, -1, 0)) / 2, (b + R(b, -1, 1)) / 2, (a + R(a, 1, 1)) * (b + R(b, 1, 0)) / 4
    lap = lambda f: R(f, 1, 0) + R(f, -1, 0) + R(f, 1, 1) + R(f, -1, 1) - 4 * f
    ta = (c * c - R(c * c, 1, 0) + R(k, -1, 1) - k) / h if transport else 0
    tb = (d * d - R(d * d, 1, 1) + R(k, -1, 0) - k) / h if transport else 0
    a, b = a + dt * (nu * lap(a) / h**2 - ta), b + dt * (nu * lap(b) / h**2 - tb)
    q = np.fft.ifft2(np.fft.fft2(R(a, -1, 0) - a + R(b, -1, 1) - b) / poids).real
    return a - q + R(q, 1, 0), b - q + R(q, 1, 1)


def taylor_green(N, n, V=1.0, transport=True, T=0.5, nu=0.05):
    h, i = 2 * np.pi / N, np.arange(N)
    w = 2 * np.cos(i * h)
    poids = w[:, None] + w - 4
    poids[0, 0] = 1
    x, y, m = i[:, None] * h, i * h, h / 2
    exact = lambda t: (V + np.sin(x - V * t) * np.cos(y + m - V * t) * np.exp(-2 * nu * t),
                       V - np.cos(x + m - V * t) * np.sin(y - V * t) * np.exp(-2 * nu * t))
    a, b = exact(0)
    for _ in range(n):
        a, b = pas_periodique(a, b, h, T / n, nu, poids, transport)
    return abs(a - exact(T)[0]).max(), a


# ——— Cavité entraînée ———
# Ghia, Ghia et Shin (1982), tableau I, Re = 100 : vitesse horizontale sur la verticale du milieu.
GHIA = [(0.9766, 0.84123), (0.9688, 0.78871), (0.9609, 0.73722), (0.9531, 0.68717), (0.8516, 0.23151), (0.7344, 0.00332),
        (0.6172, -0.13641), (0.5, -0.20581), (0.4531, -0.21090), (0.2813, -0.15662), (0.1719, -0.10150), (0.1016, -0.06434),
        (0.0703, -0.04775), (0.0625, -0.04192), (0.0547, -0.03717)]


def cavite(N, dt, T=20, Re=100):
    h, nu, s = 1 / N, 1 / Re, slice(1, -1)
    l, M = modes(N)
    somme = l[:, None] + l
    somme[0, 0] = np.inf  # la pression n’est connue qu’à une constante près
    a, b = np.zeros((N + 1, N + 2)), np.zeros((N + 2, N + 1))
    lap = lambda f: f[2:, s] + f[:-2, s] + f[s, 2:] + f[s, :-2] - 4 * f[s, s]
    for _ in range(round(T / dt)):
        a[:, 0], a[:, -1], b[0], b[-1] = -a[:, 1], 2 - a[:, -2], -b[1], -b[-2]
        c, d = (a[1:, s] + a[:-1, s]) ** 2 / 4, (b[s, 1:] + b[s, :-1]) ** 2 / 4
        k = (a[:, 1:] + a[:, :-1]) * (b[1:] + b[:-1]) / 4
        da = nu * lap(a) / h - np.diff(c, axis=0) - np.diff(k[s], axis=1)
        db = nu * lap(b) / h - np.diff(d, axis=1) - np.diff(k[:, s], axis=0)
        a[s, s] += dt / h * da
        b[s, s] += dt / h * db
        if not abs(a).max() < 1e3:
            return None
        q = -M @ ((M.T @ (np.diff(a[:, s], axis=0) + np.diff(b[s], axis=1)) @ M) / somme) @ M.T
        a[s, s] -= np.diff(q, axis=0)
        b[s, s] -= np.diff(q, axis=1)
    X, Y = np.r_[0, (np.arange(N) + 0.5) * h, 1], np.r_[0, a[N // 2, s], 1]

    def profil(z):
        """Polynôme de degré 3 par les quatre points voisins."""
        z = np.asarray(z, float)
        g = np.clip(np.searchsorted(X, z) - 2, 0, N - 2)
        return sum(Y[g + m] * np.prod([(z - X[g + q]) / (X[g + m] - X[g + q]) for q in range(4) if q != m], axis=0) for m in range(4))
    return profil


def lire_cavite(C):
    z = np.linspace(0.3, 0.6, 3001)
    return dict(bas=round(float(C(z).min()), 4), milieu=round(float(C(0.5)), 4), ecart=round(max(abs(float(C(y)) - v) for y, v in GHIA), 4))


# ——— Sillage d’un carré ———
class Canal:
    """Grille, faces ouvertes et matrice de la pression. Le carré occupe des cases entières, centré en (0 ; 0)."""

    def __init__(s, nd=6, amont=4, aval=12, haut=8):
        s.h, s.nx, s.ny, s.amont, s.haut = 1 / nd, round((amont + aval) * nd), round(haut * nd), amont, haut
        i, j = round((amont - 0.5) * nd), round((haut / 2 - 0.5) * nd)
        plein = np.zeros((s.nx, s.ny), bool)
        plein[i:i + nd, j:j + nd] = True
        s.vide = ~plein
        s.f1, s.f2 = np.ones((s.nx + 1, s.ny)), np.zeros((s.nx, s.ny + 1))
        s.f1[0] = 0
        s.f1[1:-1], s.f2[:, 1:-1] = s.vide[1:] & s.vide[:-1], s.vide[:, 1:] & s.vide[:, :-1]
        # Pression du canal sans le carré : deux matrices à trois diagonales, donc deux bases de modes. Le carré ferme quelques
        # faces : on corrige par un petit système (formule de Woodbury). Solution directe, exacte aux arrondis près.
        lx, s.mx = modes(s.nx, 3.0)  # 3 : pression nulle sur la face de sortie
        ly, s.my = modes(s.ny)
        s.inv = 1 / (lx[:, None] + ly)
        colonnes = []
        def ferme(*cases):
            colonnes.append(np.zeros((s.nx, s.ny)))
            for case, val in zip(cases, (1, -1)):
                colonnes[-1][case] = val
        for k in range(nd):
            ferme((i, j + k), (i - 1, j + k)), ferme((i + nd - 1, j + k), (i + nd, j + k))
            ferme((i + k, j), (i + k, j - 1)), ferme((i + k, j + nd - 1), (i + k, j + nd))
        ferme((i, j))  # pression fixée dans le carré, où elle ne sert pas
        s.E = np.array([e.ravel() for e in colonnes])
        s.Z = np.array([s.plat(e).ravel() for e in colonnes]).T
        s.petit = np.linalg.inv(np.diag(np.r_[-np.ones(4 * nd), 1]) + s.E @ s.Z)
        # Le long d’une paroi, la vitesse est nulle à une demi-case de là : la pente y est doublée.
        p = np.pad(plein, 1).astype(int)
        coin = p[:-1, :-1] + p[:-1, 1:] + p[1:, :-1] + p[1:, 1:]
        s.c1 = np.where((coin == 2) & (p[:-1, :-1] == p[1:, :-1]), 2.0, 1.0)
        s.c2 = np.where((coin == 2) & (p[:-1, :-1] == p[:-1, 1:]), 2.0, 1.0)

    def plat(s, b):
        return s.mx @ ((s.mx.T @ b @ s.my) * s.inv) @ s.my.T

    def poisson(s, b):
        q = s.plat(b)
        return q - (s.Z @ (s.petit @ (s.E @ q.ravel()))).reshape(q.shape)

    def pente(s, u, v, nu):
        h = s.h
        U, V = np.empty((s.nx + 1, s.ny + 2)), np.empty((s.nx + 2, s.ny + 1))
        U[:, 1:-1], U[:, 0], U[:, -1] = u, u[:, 0], u[:, -1]
        V[1:-1], V[0], V[-1] = v, -v[0], v[-1]
        c, d = (u[1:] + u[:-1]) / 2, (v[:, 1:] + v[:, :-1]) / 2
        k = (U[:, 1:] + U[:, :-1]) * (V[1:] + V[:-1]) / 4
        a1, a2 = nu / h * s.c1 * (U[:, 1:] - U[:, :-1]) - k, nu / h * s.c2 * (V[1:] - V[:-1]) - k
        b1, b2 = nu / h * (u[1:] - u[:-1]) - c * c, nu / h * (v[:, 1:] - v[:, :-1]) - d * d
        ru, rv = np.zeros_like(u), np.zeros_like(v)
        ru[1:-1] = (b1[1:] - b1[:-1] + a1[1:-1, 1:] - a1[1:-1, :-1]) / h
        ru[-1] = (u[-2] - u[-1]) / h  # sortie : le profil s’en va à la vitesse U
        rv[:, 1:-1] = (b2[:, 1:] - b2[:, :-1] + a2[1:, 1:-1] - a2[:-1, 1:-1]) / h
        return ru * s.f1, rv * s.f2

    def bilan(s, u, v):
        return (u[1:] - u[:-1] + v[:, 1:] - v[:, :-1]) * s.vide

    def projeter(s, u, v):
        q = s.poisson(-s.bilan(u, v))
        u[1:-1] -= (q[1:] - q[:-1]) * s.f1[1:-1]
        u[-1] += 2 * q[-1]
        v[:, 1:-1] -= (q[:, 1:] - q[:, :-1]) * s.f2[:, 1:-1]
        return u, v

    def lire(s, u, v, x, y):
        def entre(f, a, b):
            a, b = np.clip(a, 0, f.shape[0] - 1.001), np.clip(b, 0, f.shape[1] - 1.001)
            i, j = a.astype(int), b.astype(int)
            a, b = a - i, b - j
            return (1 - a) * (1 - b) * f[i, j] + a * (1 - b) * f[i + 1, j] + (1 - a) * b * f[i, j + 1] + a * b * f[i + 1, j + 1]
        X, Y = (x + s.amont) / s.h, (y + s.haut / 2) / s.h
        return entre(u, X, Y - 0.5), entre(v, X - 0.5, Y)


def sillage(c, Re, T, coup=0.3, images=0):
    """Départ d’un coup ; pendant une durée D/U, une poussée de côté agit derrière le carré. Renvoie le signal en P et le colorant."""
    h, nu = c.h, 1 / Re
    n = int(np.ceil(T / min(0.4 * h, 0.2 * h * h * Re) - 1e-9))
    dt = T / n
    u, v = c.f1.copy(), np.zeros_like(c.f2)
    u[0] = 1
    u, v = c.projeter(u, v)
    x, y = (np.arange(c.nx) + 0.5) * h - c.amont, np.arange(c.ny + 1) * h - c.haut / 2
    F = coup * np.exp(-2 * ((x[:, None] - 1.5) ** 2 + y**2)) * c.f2
    i, j = int(np.argmin(abs(x - 3))), c.ny // 2  # P : sur l’axe, à 3 D environ du centre du carré
    signal, vues, gouttes, verses = [v[i, j]], [], np.empty((3, 0)), 0
    for k in range(n):
        f = F if k * dt < 1 - 1e-9 else 0
        a, b = c.pente(u, v, nu)
        u1, v1 = c.projeter(u + dt * a, v + dt * (b + f))
        a1, b1 = c.pente(u1, v1, nu)
        u2, v2 = c.projeter((u + u1 + dt * a1) / 2, (v + v1 + dt * (b1 + f)) / 2)
        if images:
            if k * dt >= verses * 0.2 - 1e-9:  # deux gouttes de plus : goutte[2] vaut +1 en haut, −1 en bas
                gouttes = np.c_[[-1.5, 0.3, 1], [-1.5, -0.3, -1], gouttes]
                verses += 1
            r = np.array(c.lire(u, v, *gouttes[:2]))
            gouttes[:2] += dt * (r + np.array(c.lire(u2, v2, *(gouttes[:2] + dt * r)))) / 2
            gouttes = gouttes[:, gouttes[0] < 10.48]
            if (k + 1) % round(images / dt) == 0:
                vues.append([gouttes[:, gouttes[2] == cote] for cote in (1, -1)])
        u, v = u2, v2
        signal.append(v[i, j])
    return np.array(signal), dt, vues, abs(c.bilan(u, v)).max() / h


# Trois caractères par goutte : place au cinquantième de D. Alphabet sans guillemet, barre inverse ni accent grave.
ALPHABET = [chr(k) for k in range(35, 127) if chr(k) not in "\\`|~$"]


def coder(p):
    n = (np.rint((p[0] + 1.52) * 50).astype(int) * 401 + np.rint((p[1] + 4) * 50).astype(int)).tolist()
    B = len(ALPHABET)
    return "".join(ALPHABET[k // B // B] + ALPHABET[k // B % B] + ALPHABET[k % B] for k in n)


def pics(s, dt, debut):
    return [k for k in range(1, len(s) - 1) if s[k] > s[k - 1] and s[k] >= s[k + 1] and s[k] > 0 and k * dt > debut]


# ——— Couche limite de Blasius : f‴ + f f″/2 = 0 ———
def blasius(n=2000):
    """Runge-Kutta d’ordre 4, puis changement d’échelle : si f convient, k f(k z) aussi. Aucun tir à refaire."""
    g, h, y = lambda y: np.array([y[1], y[2], -y[0] * y[2] / 2]), 12 / n, np.array([0, 0, 1.0])
    pente = [0.0]
    for _ in range(n):
        a = g(y)
        b = g(y + h / 2 * a)
        c = g(y + h / 2 * b)
        y = y + h / 6 * (a + 2 * b + 2 * c + g(y + h * c))
        pente.append(y[1])
    k = pente[-1] ** -0.5
    z, u = np.arange(n + 1) * h / k, np.array(pente) * k * k
    return dict(epaisseur=round(float(np.interp(0.99, u[:n // 2], z[:n // 2])), 2), profil=[round(float(np.interp(e, z, u)), 3) for e in np.arange(0, 8.1, 0.5)])


def grandissement(c1, c2, d):
    """Plus grand facteur d’une onde en un pas : vitesse uniforme, Euler, différences centrées."""
    t = np.linspace(-np.pi, np.pi, 361)
    a, b = np.meshgrid(t, t)
    return np.sqrt(((1 - 2 * d * (2 - np.cos(a) - np.cos(b))) ** 2 + (c1 * np.sin(a) + c2 * np.sin(b)) ** 2).max())


def stabilite():
    h, justes, essais = 1 / 32, 0, 0
    for nu in (0.002, 0.01, 0.05, 0.3):
        for a, b in ((1, 0), (1, 1), (0.3, -0.9), (2, 0.5)):
            lim = min(h * h / (4 * nu), 2 * nu / (a * a + b * b))
            avant, apres = [grandissement(a * dt / h, b * dt / h, nu * dt / h**2) for dt in (0.98 * lim, 1.05 * lim)]
            justes += bool(avant <= 1 + 1e-9 and apres > 1 + 1e-9)
            essais += 1
    return dict(essais=essais, justes=justes)


def reference():
    espace = [taylor_green(N, n)[0] for N, n in ((16, 16), (32, 64), (64, 256))]
    suite = [taylor_green(32, n) for n in (10, 20, 40, 80)]
    temps = [abs(a[1] - b[1]).max() for a, b in zip(suite, suite[1:])]  # même grille : seul le pas de temps change
    ordre = lambda e: [round(float(np.log2(a / b)), 2) for a, b in zip(e, e[1:])]
    sans = [[taylor_green(32, 64, V, t)[0] for t in (True, False)] for V in (0.0, 1.0)]
    C = {N: cavite(N, dt) for N, dt in ((16, 0.02), (32, 0.02))}
    canal, ecoulements, fuite = Canal(), [], 0.0
    for Re in (20, 40, 60, 100):
        s, dt, vues, d = sillage(canal, Re, 48, images=2)
        fuite = max(fuite, d)
        ecoulements.append(dict(Re=Re, vues=["|".join(coder(p) for p in v) for v in vues], P=[round(float(v), 3) + 0.0 for v in s[::6]],
                                premier=round(float(s[pics(s, dt, 5)[0]]), 3), fin=round(float(abs(s[round(40 / dt):]).max()), 3)))
    return dict(
        tourbillons=dict(espace=[round(float(e), 5) for e in espace], ordre_espace=ordre(espace), temps=[round(float(e[0]), 4) for e in suite[:3]], ordre_temps=ordre(temps),
                         sur_place=[round(float(e), 6) for e in sans[0]], emportes=[round(float(e), 3) for e in sans[1]]),
        cavite=dict(cases16=lire_cavite(C[16]), cases32=lire_cavite(C[32]), profil=[round(float(C[32](y)), 3) for y in np.linspace(0, 1, 41)],
                    pas=[cavite(32, dt) is not None for dt in (0.024, 0.026)]),
        stabilite=stabilite(), blasius=blasius(), fuite_nulle=bool(fuite < 1e-12), sillages=ecoulements)


def complet():
    dire = lambda *a: print(*a, file=sys.stderr, flush=True)
    for N, dt in ((64, 0.006), (96, 0.0027)):
        dire("cavité", N, lire_cavite(cavite(N, dt)))
    for Re in (40, 60, 100):
        s, dt, _, _ = sillage(Canal(), Re, 200)
        dire("calcul long, Re", Re, "amplitude", [round(float(abs(s[round(a / dt):round((a + 10) / dt)]).max()), 4) for a in (50, 100, 150, 190)])
    dire("cavité, 32 cases : stable à 0,0246 s et à 0,025 s ?", [cavite(32, dt) is not None for dt in (0.0246, 0.025)])
    dire("profondeur limite, pile de 1 m, h = c D / 0,2, frottement du fond c supposé :", {c: round(c / 0.2, 4) for c in (0.005, 0.01)}, "m")

    def taux(canal, Re):
        """Vitesse à laquelle un très petit coup grandit (> 0) ou s’efface (< 0)."""
        s, dt, _, _ = sillage(canal, Re, 140, coup=0.01)
        p = pics(s, dt, 70)
        return float(np.polyfit(np.array(p) * dt, np.log(s[p]), 1)[0])

    seuils = {}
    for nd, amont, aval, haut in ((6, 4, 12, 8), (8, 4, 12, 8), (10, 4, 12, 8), (12, 4, 12, 8), (6, 8, 20, 16)):
        canal = Canal(nd, amont, aval, haut)
        t = [taux(canal, Re) for Re in (44, 48, 52)]
        a, b = (0, 1) if t[1] > 0 else (1, 2)
        seuil = 44 + 4 * a - 4 * t[a] / (t[b] - t[a])
        if haut == 8:
            seuils[nd] = seuil
        dire("seuil, cases par D", nd, "canal", amont + aval, "×", haut, ":", round(seuil, 1), "taux", np.round(t, 5))
    nds = np.array(list(seuils))
    for ordre in (1, 2):
        dire("seuil prolongé vers des cases nulles, erreur en Δx puissance", ordre, ":", round(float(np.polyfit(1.0 / nds**ordre, list(seuils.values()), 1)[1]), 1))
    dire("canal 28 × 16, 6 cases par D, Re = 50 : taux", round(taux(canal, 50), 5))


if __name__ == "__main__":
    print(json.dumps(reference(), ensure_ascii=False, separators=(",", ":")))
    if COMPLET:
        complet()
