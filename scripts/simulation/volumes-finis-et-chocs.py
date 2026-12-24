"""Valeurs de référence de la leçon « Volumes finis, lois de conservation et chocs ».

Écrites dans src/lib/simulateurs/references/volumes-finis-et-chocs.json par :
node scripts/verifier-code.mjs --ecrire volumes-finis-et-chocs
Route : v = 120 − 0,9 ρ (Greenshields), ρ de 0 à 133,3 voitures par km. Unités : km, h, voitures.
Solutions exactes par une autre voie que le site : le nombre de voitures passées est un minimum (formule de Lax et Hopf),
sans distinguer choc et détente. Le flux de Godunov est écrit ici comme un extremum du débit entre les deux densités.
"""
import json

import numpy as np

R = 400 / 3
Q = lambda r: r * (120 - 0.9 * r)
W = lambda r: 120 - 1.8 * r


def rusanov(g, d, l): return (Q(g) + Q(d)) / 2 - np.maximum(abs(W(g)), abs(W(d))) / 2 * (d - g)
def lax(g, d, l): return (Q(g) + Q(d)) / 2 - (d - g) / (2 * l)
def centre(g, d, l): return (Q(g) + Q(d)) / 2
def roe(g, d, l): return np.where(120 - 0.9 * (g + d) >= 0, Q(g), Q(d))
def godunov(g, d, l):
    sommet = np.where((g > R / 2) & (d < R / 2), 4000.0, np.maximum(Q(g), Q(d)))
    return np.where(g <= d, np.minimum(Q(g), Q(d)), sommet)


def avancer(r, F, secondes, dx, co=0.9, pente="aucune", anneau=False, dt=None, plafond=None, simple=False):
    """Renvoie les moyennes, puis la plus petite et la plus grande densité rencontrées.
    Co = max|Q′(ρ)| Δt/Δx, avec les densités présentes sur la route au départ : le principe du maximum borne la suite."""
    n = max(1, int(np.ceil(secondes / (dt or 3600 * co * dx / max(abs(W(r)).max(), 1e-9)) - 1e-9)))
    l = secondes / 3600 / n / dx
    N = len(r)
    voisins = np.arange(-2, N + 2)  # deux cases de plus à chaque bout : l’autre bout de l’anneau, ou la même densité
    voisins = voisins % N if anneau else np.clip(voisins, 0, N - 1)

    def euler(r):
        e = r[voisins]
        m = e[1:-1]
        if pente == "aucune":
            f = F(m[:-1], m[1:], l)
        else:
            c = np.diff(e)
            a, b = c[:-1], c[1:]
            s = (a + b) / 2 if pente == "centree" else np.where(a * b > 0, np.sign(a) * np.minimum(abs(a), abs(b)), 0)
            f = F((m + s / 2)[:-1], (m - s / 2)[1:], l)
        if plafond:
            f[plafond[0]] = min(f[plafond[0]], plafond[1])
        return r - l * np.diff(f)

    bas, haut = r.min(), r.max()
    for _ in range(n):
        r = euler(r) if pente == "aucune" or simple else (r + euler(euler(r))) / 2
        bas, haut = min(bas, r.min()), max(haut, r.max())
    return r, float(bas), float(haut)


def grille(a, b, dx):
    return a + (np.arange(round((b - a) / dx)) + 0.5) * dx


def passees(x, s, g, d):
    """Voitures à droite de x, à une constante près : min sur y de M0(y) + t·L((x − y)/t), L(u) = max(Q(ρ) − u·ρ)."""
    t = s / 3600
    M0 = lambda y: np.where(y < 0, -g * y, -d * y)
    y = np.stack([0 * x] + [np.clip(x - W(c) * t, x - 120 * t, x + 120 * t) for c in (g, d)])
    u = (x - y) / t
    c = np.clip((120 - u) / 1.8, 0, R)
    # Le minimum est en y = 0 ou au pied d’une des deux caractéristiques, du bon côté de 0.
    v = M0(y) + t * (Q(c) - u * c)
    return v.min(axis=0)


def exact_moyen(g, d, s, dx, bout):
    x = np.arange(round(2 * bout / dx) + 1) * dx - bout
    return -np.diff(passees(x, s, g, d)) / dx


def deux(g, d, dx=0.1, bout=6):
    return np.where(grille(-bout, bout, dx) < 0, float(g), float(d))


def mal_placees(r, e, dx):
    return float(abs(r - e).sum() * dx)


# 1. Le simulateur : densités après deux minutes, et vitesse du saut mesurée par le nombre de voitures.
essais = []
for g in (20, 40, 60, 80, 100, R):
    for d in (0, 20, 40, 60, 80, 100, R):
        r = avancer(deux(g, d, bout=4), godunov, 120, 0.1)[0]
        essais.append(dict(g=round(g, 3), d=round(d, 3), r=[round(float(v), 5) + 0.0 for v in r[4::9]],
                           ecart=round(mal_placees(r, exact_moyen(g, d, 120, 0.1, 4), 0.1), 4)))

# 2. Trois flux sur deux chocs et une détente : voitures mal placées après deux minutes. Tous permettent Co ≤ 1 : au plus grand
# pas permis (Co = 1), puis avec un pas deux fois plus petit. Les pentes limitées avec Heun vont à Co = 1/2.
flux = []
for g, d in ((30, 110), (110, 30), (20, 60)):
    for dx in (0.1, 0.05):
        e = exact_moyen(g, d, 120, dx, 6)
        m = lambda F, co, pente="aucune": round(mal_placees(avancer(deux(g, d, dx), F, 120, dx, co, pente)[0], e, dx), 3)
        flux.append(dict(g=g, d=d, dx=dx, lax=m(lax, 1), rusanov=m(rusanov, 1), godunov=m(godunov, 1), ordre2=m(godunov, 0.5, "limitee"),
                         demi=[m(F, 0.5) for F in (lax, rusanov, godunov)]))
# Longueur du bord 30 | 110, de 10 à 90 % du saut, Co = 1, 100 m.
x = grille(-6, 6, 0.1)
largeurs = []
for F in (lax, rusanov):
    y = avancer(deux(30, 110), F, 120, 0.1, 1)[0]
    largeurs.append(round(float(np.interp(102, y, x) - np.interp(38, y, x)), 2))

# 3. Pas trop grand : 100 | 133, deux pas de 12 s. Une seule étape donne déjà 200.
r12 = avancer(deux(100, R, bout=3), rusanov, 24, 0.1, dt=12)[0]
r1 = avancer(deux(100, R, bout=3), rusanov, 12, 0.1, dt=12)[0]
pas = dict(bas=round(float(r12.min()), 1), haut=round(float(r12.max()), 1), un=round(float(r1.max()), 3), depart=round(float(deux(100, R, bout=3).sum() * 0.1), 6), milieu=round(float(r1.sum() * 0.1), 6), voitures=round(float(r12.sum() * 0.1), 6))

# 4. Forme non conservative : vitesse mesurée pendant 3 min depuis le départ, à Co = 1, 1/2 et 1/5.
def faux(r, secondes, dx, co):
    n = int(np.ceil(secondes / 3600 / (co * dx / abs(W(r)).max()) - 1e-9))
    l = secondes / 3600 / n / dx
    for _ in range(n):
        e = np.concatenate([r[:1], r, r[-1:]])
        r = r - l * (np.maximum(W(r), 0) * (r - e[:-2]) + np.minimum(W(r), 0) * (e[2:] - r))
    return r


vitesses = []
for g, d in ((20, 60), (30, 110), (10, 50)):
    for dx in (0.1, 0.05, 0.025):
        v = lambda z: round(float(((z - deux(g, d, dx)) / (g - d)).sum() * dx * 20), 1) + 0.0
        vitesses.append(dict(g=g, d=d, dx=dx, faux=[v(faux(deux(g, d, dx), 180, dx, co)) for co in (1, 0.5, 0.2)], bon=v(avancer(deux(g, d, dx), godunov, 180, dx, 1)[0])))

# 5. Feu vert : voitures passées, Godunov et « toujours un saut ».
feu = []
for F in (godunov, rusanov, roe):
    z = avancer(deux(R, 0), F, 120, 0.1)[0]
    feu.append(round(float(z[60:].sum() * 0.1), 1) + 0.0)

# 6. Ordre : anneau de 4 km, 40 + 10 sin, après 60 s ; exact par caractéristiques, moyennes par intégrale de Gauss.
def exact_lisse(N, s):
    u, p = np.polynomial.legendre.leggauss(5)
    x = (np.arange(N) + 0.5) * 4 / N + u[:, None] * 2 / N
    r = np.full_like(x, 40.0)
    for _ in range(30):
        q = (x - W(r) * s / 3600) * np.pi / 2
        r = r - (r - 40 - 10 * np.sin(q)) / (1 - 10 * np.cos(q) * np.pi / 2 * 1.8 * s / 3600)
    return p @ r / 2


ordres = []
for N in (40, 80, 160, 320):
    r0, r1 = exact_lisse(N, 0), exact_lisse(N, 60)
    e = lambda F, co, pente: mal_placees(avancer(r0, F, 60, 4 / N, co, pente, anneau=True)[0], r1, 4 / N)
    ordres.append(dict(N=N, godunov=round(e(godunov, 1, "aucune"), 4), limitee=round(e(godunov, 0.5, "limitee"), 4), centree=round(e(godunov, 0.5, "centree"), 4),
                       euler=round(mal_placees(avancer(r0, godunov, 60, 4 / N, 0.5, "limitee", anneau=True, simple=True)[0], r1, 4 / N), 4)))

# 7. Pentes sans limiteur contre une file à l’arrêt ; bornes sur des départs tirés au hasard.
file = {}
for pente in ("centree", "limitee"):
    _, bas, haut = avancer(deux(20, R), godunov, 120, 0.1, 0.45, pente)
    file[pente] = [round(bas, 1) + 0.0, round(haut, 1)]
# Moyenne des deux débits : premier multiple de 5 s où la densité a dépassé 1 000 voitures par km.
explose = next(s for s in range(5, 121, 5) if avancer(deux(20, R), centre, s, 0.1, dt=1.25)[2] > 1000)
h = np.random.default_rng(2026)
sorties = 0
for k in range(100):
    r = h.random(60) * R if k % 2 else np.where(h.random(60) < 0.5, 0, R)
    for F, co, pente in ((godunov, 0.5, "limitee"), (rusanov, 0.5, "limitee"), (godunov, 1, "aucune"), (rusanov, 1, "aucune")):
        _, bas, haut = avancer(r, F, 60, 0.1, co, pente, anneau=True)
        sorties += bas < -1e-9 or haut > R + 1e-9

# 8. Une bosse sur un anneau de 6 km ; une rampe de 30 à 110 sur 2 km ; un rétrécissement à 3 000 voitures par heure.
x = grille(0, 6, 0.05)
z, bosse = 20 + 20 * np.exp(-(((x - 1.5) / 0.3) ** 2)), []
for s in (0, 60, 240, 300):
    if s:
        z = avancer(z, godunov, s, 0.05, 0.5, "limitee", anneau=True)[0]
    bosse.append(round(float(z.max()), 1))


def sommet_exact(s):
    """Sommet de la solution exacte, sans grille de calcul : le pied y de la caractéristique qui arrive en x rend minimal
    M0(y) + t·L((x − y)/t). Quand x avance, y saute par-dessus ce que le choc a avalé ; on cherche où il dépasse le sommet de départ."""
    t = s / 3600
    y = np.linspace(-1.5, 4.5, 60001)
    r0 = 20 + 20 * np.exp(-(((y - 1.5) / 0.3) ** 2))
    M0 = -np.concatenate([[0], np.cumsum((r0[1:] + r0[:-1]) / 2) * (y[1] - y[0])])
    a, b = 1.5 + 40 * t, 1.5 + 90 * t
    for _ in range(30):
        x = (a + b) / 2
        c = (120 - (x - y) / t) / 1.8
        k = int(np.argmin(np.where((c >= 0) & (c <= R), M0 + t * 0.9 * c * c, np.inf)))
        a, b = (x, b) if y[k] < 1.5 else (a, x)
        if y[k] >= 1.5:
            haut = float(r0[k])
    return round(haut, 1)


bosse_exacte = [sommet_exact(s) for s in (30, 60, 300)]
# Naissance d’un choc : premier croisement de deux caractéristiques voisines, en secondes.
def naissance(r0, x):
    a = W(r0)
    return round(float((np.diff(x) / np.maximum(-np.diff(a), 1e-12)).min() * 3600), 1)


x = np.linspace(-1, 1, 20001)
chocs = dict(rampe=naissance(70 + 40 * x, x), sinus=naissance(70 + 40 * np.sin(np.pi * x / 2), x), bosse=naissance(20 + 20 * np.exp(-((x / 0.3) ** 2)), x))
x = grille(-3, 3, 0.05)
rampe = []
for s in (0, 25, 50, 100):
    y = np.interp(x, [-1, 1], [30, 110])
    y = avancer(y, godunov, s, 0.05, 0.5, "limitee")[0] if s else y
    rampe.append(round(float(np.interp(102, y, x) - np.interp(38, y, x)), 2))
goulot = []
for amont in (30, 40):
    y = avancer(np.full(120, float(amont)), godunov, 300, 0.05, dt=2.5, plafond=(60, 3000.0))[0]
    goulot.append(dict(amont=amont, haut=round(float(y.max()), 2), aval=round(float(y[70]), 2), file=round(float(((y[:60] - amont) / (100 - amont)).sum() * 0.05), 3) + 0.0))

print(json.dumps(dict(essais=essais, flux=flux, largeurs=largeurs, explose=explose, pas=pas, vitesses=vitesses, feu=feu, ordres=ordres, file=file, sorties=int(sorties),
                      bosse=bosse, bosse_exacte=bosse_exacte, chocs=chocs, rampe=rampe, goulot=goulot), indent=1))
