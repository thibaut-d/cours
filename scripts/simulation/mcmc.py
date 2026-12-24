import json

import numpy as np

t6 = np.arange(6.0)
y6 = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])
rond = lambda v, c: np.round(np.asarray(v, float), c).tolist()
sig = lambda v, c=2: float(f"{v:.{c}g}")


def ln_piece(tau, dehors=5.0, t=t6, y=y6):
    """ln(a priori plat × vraisemblance) de la pièce, à une constante près."""
    tau = np.asarray(tau, float)
    dedans = (tau > 2) & (tau < 40)
    r = y - dehors - (20 - dehors) * np.exp(-t / np.where(dedans, tau, 10.0)[..., None])
    return np.where(dedans, -(r**2).sum(-1) / (2 * 0.2**2), -np.inf)


def moments(x, p):
    p = p / p.sum()
    m = (p * x).sum()
    return float(m), float((p * (x - m) ** 2).sum() ** 0.5)


def diagnostics(c):
    """R chapeau (chaînes coupées en deux) et taille efficace ; c : une ligne par chaîne."""
    m = c.reshape(2 * len(c), -1)
    n, W = m.shape[1], m.var(axis=1, ddof=1).mean()
    V = (n - 1) / n * W + m.mean(axis=1).var(ddof=1)
    f = np.fft.rfft(m - m.mean(axis=1, keepdims=True), 2 * n)
    rho = 1 - (W - np.fft.irfft(np.abs(f) ** 2)[:, :n].mean(axis=0) / n) / V
    rho[0] = 1
    P = rho[: n // 2 * 2].reshape(-1, 2).sum(axis=1)
    fin = int(np.argmax(P < 0)) if (P < 0).any() else len(P)
    return float((V / W) ** 0.5), float(m.size / (2 * P[:fin].sum() - 1))


def metropolis(ln_f, x, saut, n, rng):
    """x : (chaînes, paramètres) ; saut(z) transforme un tirage normal centré réduit en déplacement."""
    L, suite, oui = ln_f(x), [], 0.0
    for _ in range(n):
        essai = x + saut(rng.normal(size=x.shape))
        Le = ln_f(essai)
        ok = np.log(1 - rng.random(len(x))) < Le - L
        x, L, oui = np.where(ok[:, None], essai, x), np.where(ok, Le, L), oui + ok.mean()
        suite.append(x)
    return np.array(suite), oui / n


def hmc(V_grad, x, h, N, n, rng, u=1.0):
    """Verlet à N pas de taille h, dans l’unité u de chaque paramètre, puis accepter ou refuser."""
    (V, g), suite, oui = V_grad(x), [], 0.0
    with np.errstate(over="ignore", invalid="ignore"):
        for _ in range(n):
            p0 = rng.normal(size=x.shape)
            p, x2, g2 = p0, x, g
            for _ in range(N):
                p = p - h / 2 * u * g2
                x2 = x2 + h * u * p
                V2, g2 = V_grad(x2)
                p = p - h / 2 * u * g2
            baisse = np.nan_to_num(V - V2 + ((p0**2).sum(-1) - (p**2).sum(-1)) / 2, nan=-np.inf)
            ok = np.log(1 - rng.random(len(x))) < baisse
            x, g, V, oui = np.where(ok[:, None], x2, x), np.where(ok[:, None], g2, g), np.where(ok, V2, V), oui + ok.mean()
            suite.append(x)
    return np.array(suite), oui / n


# --- Un paramètre : la loi de τ, sur une grille ---
g = np.linspace(2.01, 39.99, 37981)
p6 = np.exp(ln_piece(g))
m1, s1 = moments(g, p6 / p6.max())
deux = lambda tau: ln_piece(tau, t=t6[:2], y=y6[:2])
p2 = np.exp(deux(g))
sans = p2 / g
queue = lambda p: float(100 * p[g > 15].sum() / p.sum())

# --- Simulateur : matrice de Metropolis sur une grille fine ---
sauts = []
for saut in (0.02, 0.1, 0.6, 3.0, 20.0, 0.66):
    x = np.linspace(8.4, 12.6, 1201)
    L, dx = ln_piece(x), x[1] - x[0]
    M = np.exp(-((x[:, None] - x) ** 2) / (2 * saut**2)) * dx / (saut * (2 * np.pi) ** 0.5) * np.exp(np.minimum(0, L[:, None] - L))
    pi = np.exp(L - L.max())
    pi /= pi.sum()
    oui = float((M.sum(axis=0) * pi).sum())
    np.fill_diagonal(M, 0)
    M[np.diag_indices(len(x))] = 1 - M.sum(axis=0)
    f = x - (pi * x).sum()
    z = np.linalg.solve(np.eye(len(x)) - M.T + pi, f)
    sauts.append(dict(saut=saut, oui=round(100 * oui, 1), temps=sig(2 * (pi * f * z).sum() / (pi * f * f).sum() - 1, 3), stationnaire=bool(np.abs(M @ pi - pi).max() < 1e-12)))
repere = sauts.pop()  # le repère de 44 %, un seul paramètre

# --- Refus oubliés : trois états, exact ---
pi3 = np.array([0.5, 0.25, 0.25])
M3 = 0.5 * np.minimum(1, pi3[:, None] / pi3)
np.fill_diagonal(M3, 0)
M3[np.diag_indices(3)] = 1 - M3.sum(axis=0)
bouge = pi3 * (1 - np.diag(M3))

# --- Saut proportionnel, avec et sans le terme correctif ---
rng = np.random.default_rng(2026)
hastings = []
for corrige in (1, 0):
    # Une marche dans ln τ ; le terme correctif ajoute ln τ au logarithme.
    c, _ = metropolis(lambda v: deux(np.exp(v[:, 0])) + corrige * v[:, 0], np.log(rng.uniform(9, 16, (100, 1))), lambda z: 0.4 * z, 3000, rng)
    e = np.exp(c[200:, :, 0])
    hastings.append([round(float(e.mean()), 1), round(100 * float((e > 15).mean()))])

# --- Deux paramètres : τ et la température dehors ---
G, D = np.linspace(4, 40, 1441), np.linspace(0, 10, 401)
b = np.exp(-t6 / G[:, None])
S = ((y6 - D[:, None] - (20 - D[:, None]) * b[:, None, :]) ** 2).sum(-1)
P = np.exp(-(S - S.min()) / 0.08 - (D - 5) ** 2 / 2)
(mt, st), (md, sd) = moments(G, P.sum(axis=1)), moments(D, P.sum(axis=0))
P /= P.sum()
rho = float(((G[:, None] - mt) * (D - md) * P).sum() / st / sd)


def gibbs(tau, n, rng):
    """Beaucoup de chaînes à la fois ; τ tiré par inversion sur une grille, dehors par sa cloche."""
    gr, suite = np.linspace(6, 20, 281), []
    e = np.exp(-t6 / gr[:, None])
    for _ in range(n):
        w = 1 - np.exp(-t6 / tau[:, None])
        k = 1 + (w**2).sum(-1) / 0.04
        d = (5 + (w * (y6 - 20 * (1 - w))).sum(-1) / 0.04) / k + rng.normal(size=len(tau)) / k**0.5
        # Somme des carrés développée : a + 2 b d + c d².
        r0, r1 = y6 - 20 * e, e - 1
        s = (r0**2).sum(-1) + 2 * np.outer(d, (r0 * r1).sum(-1)) + np.outer(d**2, (r1**2).sum(-1))
        F = np.cumsum(np.exp(-(s - s.min(axis=1, keepdims=True)) / 0.08), axis=1)
        tau = gr[(F < rng.random((len(tau), 1)) * F[:, -1:]).sum(axis=1)]
        suite.append(np.stack([tau, d], axis=1))
    return np.array(suite)


ln_deux = lambda x: ln_piece(x[:, 0], x[:, 1:]) - (x[:, 1] - 5) ** 2 / 2
temps = lambda c, m, s: float(len(c) * ((c.mean(axis=0) - m) ** 2).mean() / s**2)
depart = np.tile([mt, md], (300, 1))
rng = np.random.default_rng(2026)
c = gibbs(depart[:, 0], 1100, rng)[100:]
t_gibbs = c[:, :, 0].size / diagnostics(c[:, :, 0].T)[1]  # par les autocorrélations, moins bruité
Gc = np.linalg.cholesky([[st**2, rho * st * sd], [rho * st * sd, sd**2]])
u2 = np.array([st, sd])
droit = metropolis(ln_deux, depart, lambda z: 1.7 * u2 * z, 2200, rng)
biais = metropolis(ln_deux, depart, lambda z: 1.7 * z @ Gc.T, 2200, rng)
t_droit, t_biais = temps(droit[0][200:, :, 0], mt, st), temps(biais[0][200:, :, 0], mt, st)
cloches = []
for r in (0.5, 0.9, 0.99):
    a, s, moy = rng.normal(size=1000), (1 - r * r) ** 0.5, 0.0
    for _ in range(2000):
        a = r * (r * a + s * rng.normal(size=1000)) + s * rng.normal(size=1000)
        moy = moy + a / 2000
    cloches.append([r, round((1 + r * r) / (1 - r * r), 1), sig(2000 * (moy**2).mean())])

# --- Dix paramètres : huit pièces, le dehors, le bruit ---
t = np.arange(2.0, 13, 2)
vrais = np.array([6, 7, 8, 9, 10, 11, 12, 14.0])
Y = np.round(4 + 16 * np.exp(-t / vrais[:, None]) + np.random.default_rng(2026).normal(0, 0.2, (8, 6)), 1)

# Réponse de contrôle, sans tirage : à dehors et bruit fixés, chaque pièce est une loi à un paramètre.
D10, ls, G10 = np.linspace(2.8, 5.6, 71), np.linspace(np.log(0.1), np.log(0.4), 57), np.linspace(3, 20, 681)
W, A1, A2 = -48 * ls - (D10[:, None] - 5) ** 2 / 2, [], []
e10 = np.exp(-t / G10[:, None])
for i in range(8):
    S = ((Y[i] - D10[:, None, None] - (20 - D10[:, None, None]) * e10) ** 2).sum(-1)
    E = np.exp(-(S - S.min(axis=1, keepdims=True))[:, None] / (2 * np.exp(2 * ls)[:, None]))
    a = E.sum(-1)
    W = W + np.log(a) - S.min(axis=1)[:, None] / (2 * np.exp(2 * ls))
    A1.append(E @ G10 / a)
    A2.append(E @ G10**2 / a)
Q = np.exp(W - W.max())
Q /= Q.sum()
m10 = np.array([(Q * a).sum() for a in A1] + [(Q.sum(1) * D10).sum(), (Q.sum(0) * ls).sum()])
v10 = np.array([(Q * a).sum() for a in A2] + [(Q.sum(1) * D10**2).sum(), (Q.sum(0) * ls**2).sum()]) - m10**2
u10 = v10**0.5
bruit = float((Q.sum(0) * np.exp(ls)).sum())
cor10 = [float(((Q * a * D10[:, None]).sum() - m10[i] * m10[8]) / u10[i] / u10[8]) for i, a in enumerate(A1)]


def V10(x):
    """Énergie de position des dix paramètres et sa pente ; x : (chaînes, 10), le dernier est ln σ."""
    tau, d, s = x[:, :8, None], x[:, 8, None, None], x[:, 9]
    ok = ((x[:, :8] > 2) & (x[:, :8] < 40)).all(-1) & (np.abs(s + 1.15) < 2.76)
    tau, v = np.where(ok[:, None, None], tau, 10.0), np.exp(2 * np.where(ok, s, 0))
    e = np.exp(-t / tau)
    r = Y - d - (20 - d) * e
    S = (r**2).sum((-1, -2))
    pente = np.empty(x.shape)
    pente[:, :8] = -(r * (20 - d) * e * t / tau**2).sum(-1) / v[:, None]
    pente[:, 8] = -(r * (1 - e)).sum((-1, -2)) / v + (x[:, 8] - 5)
    pente[:, 9] = 48 - S / v
    return np.where(ok, 48 * s + S / (2 * v) + (x[:, 8] - 5) ** 2 / 2, np.inf), pente


# Contrôle de la pente par différences finies.
x0 = (m10 + 0.7 * u10)[None]
fini = [(V10(x0 + 1e-5 * np.eye(10)[[k]])[0] - V10(x0 - 1e-5 * np.eye(10)[[k]])[0])[0] / 2e-5 for k in range(10)]
pente_ok = bool(np.abs(np.array(fini) / V10(x0)[1][0] - 1).max() < 1e-4)

# Coût : essais nécessaires pour un tirage indépendant, au pire des dix paramètres (200 chaînes).
K = 200
x0 = hmc(V10, m10 + 0.5 * u10 * rng.normal(size=(K, 10)), 0.2, 10, 60, rng, u10)[0][-1]
pire = lambda c, par: sig(par * max(temps(c[:, :, k], m10[k], u10[k]) for k in range(10)))
c, oui = metropolis(lambda x: -V10(x)[0], x0, lambda z: 0.5 * u10 * z, 4000, rng)
couts = dict(metropolis=[pire(c, 1), round(100 * oui)])
c, oui = hmc(V10, x0, 0.25, 10, 300, rng, u10)
Gd = np.linalg.cholesky(np.cov(c[::5].reshape(-1, 10).T))
couts["hmc"] = [pire(c, 10), round(100 * oui)]
# La même covariance donnée à HMC : on explore y, avec x = Gd · y.
def V_oriente(y):
    V, pente = V10(y @ Gd.T)
    return V, pente @ Gd


c, oui = hmc(V_oriente, np.linalg.solve(Gd, x0.T).T, 0.7, 2, 600, rng)
couts["hmc_oriente"] = [pire(c @ Gd.T, 2), round(100 * oui)]
c, oui = metropolis(lambda x: -V10(x)[0], x0, lambda z: 0.75 * z @ Gd.T, 2000, rng)
couts["oriente"] = [pire(c, 1), round(100 * oui)]

# La réponse : quatre chaînes, départs dispersés.
h = np.random.default_rng(2027)
x0 = np.concatenate([h.uniform(5, 16, (4, 8)), h.uniform(3, 7, (4, 1)), np.log(h.uniform(0.2, 0.6, (4, 1)))], axis=1)
bloque = hmc(V10, x0, 0.2, 10, 200, h, u10)[1]  # sans rodage à petits pas : tout est refusé
debut = [hmc(V10, x0, 0.02, 10, 100, h, u10)[0]]  # rodage : pas dix fois, puis deux fois plus courts
debut.append(hmc(V10, debut[0][-1], 0.1, 10, 100, h, u10)[0])
c, oui = hmc(V10, debut[1][-1], 0.2, 10, 2000, h, u10)
trace = np.concatenate([x0[None], *debut, c])[:, :, 8]
diag = [diagnostics(c[:, :, k].T) for k in range(10)]
m, s = c.mean(axis=(0, 1)), c.std(axis=(0, 1))
dix = dict(
    Y=Y.tolist(), grille=[rond(m10, 2), rond(u10, 2)], bruit=round(bruit, 2), cor=[round(min(cor10), 2), round(max(cor10), 2)],
    chaine=[rond(m, 2), rond(s, 2)], ecart_max=round(float(np.abs((m - m10) / u10).max()), 2), bruit_chaine=round(float(np.exp(c[:, :, 9]).mean()), 2),
    bloque=round(100 * bloque, 1), oui=round(100 * oui), R_max=round(max(d[0] for d in diag), 3), ne_min=sig(min(d[1] for d in diag)), ne_dehors=sig(diag[8][1]),
    dehors95=rond(np.quantile(c[:, :, 8], [0.025, 0.975]), 1), couts=couts, pente_ok=pente_ok,
)

# --- Deux bosses : la fréquence d’une masse mesurée toutes les 0,4 s ---
tm, xm = 0.4 * np.arange(1, 6), np.array([-8, -1, 5, -7, 4.0])


def ln_modes(x, tm=tm, xm=xm):
    F = x[:, 0]
    return np.where((F > 0) & (F < 2.5), -((xm - 10 * np.cos(2 * np.pi * F[:, None] * tm)) ** 2).sum(-1) / 8, -np.inf)


F = np.linspace(0.0005, 2.4995, 2500)
pm = np.exp(ln_modes(F[:, None]))
haut = F > 1.25
bosses = [moments(F[~haut], pm[~haut]), moments(F[haut], pm[haut])]
modes = dict(part_haut=round(100 * float(pm[haut].sum() / pm.sum())), centres=[round(b[0], 2) for b in bosses], ecart=round(bosses[1][1], 3), tirages_ronds=np.round(10 * np.cos(2 * np.pi * 1.6 * tm) + np.random.default_rng(2026).normal(0, 2, 5)).tolist(), essais=[])
suites = []
for dep in ([1.4, 1.5, 1.6, 1.7], [0.9, 1.4, 1.5, 1.6]):
    c = metropolis(ln_modes, np.array(dep)[:, None], lambda z: 0.05 * z, 3000, np.random.default_rng(2026))[0][:, :, 0]
    R, ne = diagnostics(c[1000:].T)
    suites.append(c)
    modes["essais"].append([round(float(c[1000:].mean()), 2), round(R, 2), sig(ne), round(100 * float((c[1000:] > 1.25).mean()))])
# Un relevé de plus, à 1 s : −8 cm. Il départage les deux bosses.
p1 = np.exp(ln_modes(F[:, None], np.append(tm, 1.0), np.append(xm, -8.0)))
modes["avec_1s"] = round(100 * float(p1[haut].sum() / p1.sum()), 1)


def V_modes(x):
    F, k = x[:, :1], 2 * np.pi * tm
    ok = (F[:, 0] > 0) & (F[:, 0] < 2.5)
    r = xm - 10 * np.cos(F * k)
    return np.where(ok, (r**2).sum(-1) / 8, np.inf), (r * 10 * k * np.sin(F * k)).sum(-1, keepdims=True) / 4


c = hmc(V_modes, np.array([[1.4], [1.5], [1.6], [1.7]]), 0.2, 8, 3000, np.random.default_rng(2026), bosses[1][1])[0]
modes["hmc_bas"] = round(100 * float((c < 1.25).mean()), 1)


# --- Entonnoir : l’échelle de neuf paramètres dépend du dixième ---
def V_entonnoir(x):
    v, w = x[:, 0], x[:, 1:]
    q = (w**2).sum(1) * np.exp(-v)
    return v * v / 18 + 4.5 * v + q / 2, np.concatenate([(v / 9 + 4.5 - q / 2)[:, None], w * np.exp(-v)[:, None]], axis=1)


# Un lancer raté tient à un dernier bit : on n’écrit que des conclusions, vraies sur 20 groupes de quatre chaînes.
h, n = np.random.default_rng(2026), 80
x0 = np.zeros((n, 10))
x0[:, 0] = np.tile([-3.0, -1, 1, 3], n // 4)
x0[:, 1:] = h.normal(size=(n, 9)) * np.exp(x0[:, :1] / 2)
c, oui = hmc(V_entonnoir, x0, 0.3, 20, 2500, h)
v = c[500:, :, 0].T
bas = (v < -3.84).mean(axis=1)
groupes = [diagnostics(v[i : i + 4]) for i in range(0, n, 4)]
entonnoir = dict(accepte_plus_de_75=bool(oui > 0.75), bas_moins_de_2_pour_cent=bool(bas.mean() < 0.02), bas_jamais_vu_par_la_plupart=bool(np.median(bas) == 0), regle_refuse_tout=all(R > 1.01 or ne < 400 for R, ne in groupes))

# --- Séries montrées par les images ---
h = np.random.default_rng(2026)
x, L, serie = 14.0, float(ln_piece(14.0)), [14.0]  # comme code/01-metropolis.py
for _ in range(20000):
    e = x + 0.6 * h.normal()
    Le = float(ln_piece(e))
    ok = bool(np.log(1 - h.random()) < Le - L)
    if ok:
        x, L = e, Le
    serie.append(x)
serie = np.array(serie)
c1 = serie[501:] - serie[501:].mean()
auto = [round(float((c1[k:] * c1[: len(c1) - k]).sum() / (c1**2).sum()), 2) + 0.0 for k in range(31)]
Rg = gibbs(np.array([12.0]), 60, np.random.default_rng(2026))[:, 0]
# Une trajectoire de HMC dans le plan (τ ; dehors), pas courts, pour l’image.


def V2(x):
    w = np.exp(-t6 / x[:, :1])
    r = (y6 - x[:, 1:] - (20 - x[:, 1:]) * w) / 0.04
    return (r**2).sum(-1) * 0.02 + (x[:, 1] - 5) ** 2 / 2, np.stack([-(r * (20 - x[:, 1:]) * w * t6).sum(-1) / x[:, 0] ** 2, -(r * (1 - w)).sum(-1) + x[:, 1] - 5], axis=1)


x, p = np.array([[11.4, 3.5]]), np.array([[0.5, 1.0]])
traj, energie = [x[0]], []
V, gr = V2(x)
energie.append(float(V[0] + (p**2).sum() / 2))
for _ in range(12):
    p = p - 0.125 * u2 * gr
    x = x + 0.25 * u2 * p
    V, gr = V2(x)
    p = p - 0.125 * u2 * gr
    traj.append(x[0])
    energie.append(float(V[0] + (p**2).sum() / 2))

print(json.dumps(dict(
    un=dict(moyenne=round(m1, 2), ecart=round(s1, 3), chaine=[round(float(serie[501:].mean()), 2), round(float(serie[501:].std()), 2)], temps=sig(1 + 2 * sum(auto[1:11])), auto=auto),
    sauts=sauts,
    repere=repere,
    trois=dict(M=M3.tolist(), sans_refus=rond(bouge / bouge.sum(), 3)),
    hastings=dict(grille=[round(moments(g, p2)[0], 1), round(queue(p2))], sans=[round(moments(g, sans)[0], 1), round(queue(sans))], chaines=hastings),
    deux=dict(tau=[round(mt, 1), round(st, 2)], dehors=[round(md, 1), round(sd, 2)], rho=round(rho, 3), gibbs=sig(t_gibbs), theorie=sig((1 + rho**2) / (1 - rho**2)), droit=[sig(t_droit), round(100 * droit[1])], biais=[sig(t_biais), round(100 * biais[1])]),
    cloches=cloches,
    dix=dix,
    modes=modes,
    entonnoir=entonnoir,
    images=dict(
        gibbs=rond(Rg, 3), trajectoire=rond(traj, 3), energie=rond(energie, 2),
        dehors=rond(trace[:300:3].T, 2), modes=[rond(s[:3000:20].T, 3) for s in suites],
        histogramme=rond(np.histogram(serie[501:], np.linspace(9, 11.5, 26))[0] / len(serie[501:]) / 0.1, 3),
    ),
), ensure_ascii=False))
