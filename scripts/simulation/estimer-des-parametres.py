"""Valeurs de référence de la leçon « Estimer, de la vraisemblance à Bayes ».

Écrites dans src/lib/simulateurs/references/estimer-des-parametres.json par :
node scripts/verifier-code.mjs --ecrire estimer-des-parametres
Pièce qui refroidit : T = 5 + 15 e^(-t/tau), temps en heures, bruit normal d'écart type connu 0,2 °C.
Mesures inventées : six relevés (« Construire un modèle »). Fabriquées avec tau = 10 h : cent relevés (graine 2026),
les mêmes que dans « Moindres carrés et QR ». Une graine par série indépendante.
"""
import json

import numpy as np
from scipy.optimize import minimize_scalar

R = lambda v, n=3: round(float(v), n) + 0.0
A = lambda v, n=3: [R(x, n) for x in np.ravel(v)]
SIGMA = 0.2
T = lambda t, tau, dehors=5: dehors + (20 - dehors) * np.exp(-t / tau)
effet = lambda t, tau: 15 * t / tau**2 * np.exp(-t / tau)
t6, y6 = np.arange(6.0), np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])
t100 = np.arange(100) / 10
y100 = np.round(T(t100, 10) + np.random.default_rng(2026).normal(0, SIGMA, 100), 1)
SERIES = {2: (t6[:2], y6[:2]), 6: (t6, y6), 100: (t100, y100)}

normale = lambda e, s=SIGMA: np.exp(-(e**2) / (2 * s**2)) / (s * np.sqrt(2 * np.pi))
S = lambda tau, t=t6, y=y6: float(np.sum((y - T(t, tau)) ** 2))
trouver = lambda f: minimize_scalar(f, bounds=(2, 40), method="bounded", options=dict(xatol=1e-9)).x

# --- Chapitres 1 et 2
densites = {str(x): dict(prevu=A(T(t6, x), 2), densites=A(normale(y6 - T(t6, x)), 3), produit=float(f"{np.prod(normale(y6 - T(t6, x))):.2g}"), S=R(S(x), 3)) for x in (8, 10, 12)}
g = np.linspace(2, 40, 3801)
aire5 = np.trapezoid(normale(14.2 - T(5, g)), g)
tau6 = trouver(S)
absolu = lambda y: trouver(lambda x: np.sum(np.abs(y - T(t6, x))))
faute = np.append(y6[:5], 17.2)
durees = np.array([5, 10, 30])
clients = np.random.default_rng(2028).poisson(0.8 * durees)

# --- Lois a posteriori sur une grille
PRIORS = [("plat", 2, 40, lambda x: 1 + 0 * x), ("souple", 2, 40, lambda x: normale(x - 8, 1)), ("trop sur", 2, 40, lambda x: normale(x - 7, 0.5)), ("coupe", 5, 9, lambda x: 1 + 0 * x)]


def resumer(x, p):
    p = p / np.trapezoid(p, x)
    m = np.trapezoid(x * p, x)
    F = np.concatenate([[0], np.cumsum((p[1:] + p[:-1]) / 2 * np.diff(x))])
    q = np.interp([0.025, 0.5, 0.975], F, x)
    return dict(moyenne=R(m), ecart=R(np.sqrt(np.trapezoid((x - m) ** 2 * p, x))), quantiles=A(q), mode=R(x[p.argmax()], 2)), p


def posterieure(prior, t, y, dehors=5):
    _, a, b, f = prior
    x = np.linspace(a, b, round((b - a) * 100) + 1)
    S_ = np.sum((y[:, None] - T(t[:, None], x, dehors)) ** 2, axis=0)
    return x, f(x) * np.exp(-(S_ - S_.min()) / (2 * SIGMA**2))


simulateur = [dict(a=k, n=n, **resumer(*posterieure(p, *SERIES[n]))[0]) for k, p in enumerate(PRIORS) for n in SERIES]
# Même loi écrite avec k = 1/tau : la densité est multipliée par tau², la probabilité ne change pas.
x, p = posterieure(PRIORS[0], *SERIES[2])
x, p = np.linspace(2, 40, 38001), np.interp(np.linspace(2, 40, 38001), x, p)
p /= np.trapezoid(p, x)
dans = lambda u, d, a, b: np.trapezoid(np.interp(np.linspace(a, b, 4001), u, d), np.linspace(a, b, 4001))
reecrire = dict(mode_tau=R(x[p.argmax()], 1), mode_k=R(1 / x[(p * x**2).argmax()], 4), mode_k_en_heures=R(x[(p * x**2).argmax()], 1), proba_tau=R(dans(x, p, 9, 12), 2), proba_k=R(dans(1 / x[::-1], (p * x**2)[::-1], 1 / 12, 1 / 9), 2))

# --- Information de Fisher, borne, plan d'expérience
fisher = lambda t, tau=10: float(np.sum(effet(np.asarray(t, float), tau) ** 2) / SIGMA**2)


def ajuster(y, t):
    q = np.full(len(y), 10.0)
    for _ in range(30):
        J = effet(t, q[:, None])
        q = np.clip(q + np.sum((y - T(t, q[:, None])) * J, axis=1) / np.sum(J**2, axis=1), 2, 40)
    return q


def series(t, graine, n=20_000):
    y = T(t, 10) + np.random.default_rng(graine).normal(0, SIGMA, (n, len(t)))
    q = ajuster(y, t)
    return dict(moyenne=R(q.mean(), 2), ecart=R(q.std(), 2), borne=R(fisher(t) ** -0.5, 3), variance_sur_n=R(np.mean(np.sum((y - T(t, q[:, None])) ** 2, axis=1)) / len(t) / SIGMA**2, 2))


def couverture(prior, vrais, graine):
    """Part des intervalles à 95 % qui contiennent le vrai tau, six relevés par série, grille de 2 à 40 h."""
    x = np.linspace(2, 40, 1901)
    M = T(t6[:, None], x)
    y = T(t6, vrais[:, None]) + np.random.default_rng(graine).normal(0, SIGMA, (len(vrais), 6))
    S_ = np.sum(M**2, axis=0) - 2 * y @ M
    p = prior[3](x) * np.exp(-(S_ - S_.min(axis=1, keepdims=True)) / (2 * SIGMA**2))
    F = np.cumsum((p[:, 1:] + p[:, :-1]) / 2, axis=1)
    avant = np.array([np.interp(v, x[1:], f / f[-1]) for f, v in zip(F, vrais)])
    return R(np.mean((avant >= 0.025) & (avant <= 0.975)), 2)


couv = dict(
    plat_10=couverture(PRIORS[0], np.full(10_000, 10.0), [2026, 48, 3]),
    trop_sur_10=couverture(PRIORS[2], np.full(10_000, 10.0), [2026, 48, 4]),
    trop_sur_tires=couverture(PRIORS[2], np.random.default_rng([2026, 48, 5]).normal(7, 0.5, 10_000), [2026, 48, 6]),
)
faux = [dict(n=n, **resumer(*posterieure(PRIORS[0], t100[:n], y100[:n], 8))[0]) for n in (25, 50, 100)]
for v in faux:
    v["residu"] = R(np.sqrt(np.mean((y100[:v["n"]] - T(t100[:v["n"]], v["mode"], 8)) ** 2)), 2)
# Un seul relevé exact à 10 h : tau trouvé si l'on se trompe d'un degré sur le dehors, puis sur le départ.
vrai10 = T(10, 10)
decalages = dict(dehors6=R(10 / np.log((20 - 6) / (vrai10 - 6)), 2), depart21=R(10 / np.log((21 - 5) / (vrai10 - 5)), 2))
# A priori plat en 1/tau, mêmes bornes : densité en 1/tau² quand on l'écrit avec tau.
INVERSE = ("plat en 1/tau", 2, 40, lambda x: x**-2.0)
plat_inverse = {str(n): resumer(*posterieure(INVERSE, *SERIES[n]))[0] for n in (2, 6)}

print(json.dumps(dict(
    y100=A(y100, 1),
    densites=densites, aire5=R(aire5, 2), rapport=float(f"{np.exp((S(8) - S(10)) / (2 * SIGMA**2)):.2g}"),
    cent={str(k): dict(S=R(S(k, t100, y100), 2), log=R(np.sum(np.log(normale(y100 - T(t100, k)))), 1)) for k in (5, 6, 10)},
    maximum=dict(tau=R(tau6), S=R(S(tau6), 4), laplace=R(absolu(y6), 2), faute=[R(trouver(lambda v: S(v, t6, faute)), 2), R(absolu(faute), 2)], sigma_n=R(np.sqrt(S(tau6) / 6)), sigma_n1=R(np.sqrt(S(tau6) / 5)), marge=R(1.96 * fisher(t6, tau6) ** -0.5)),
    guichet=dict(clients=[int(k) for k in clients], vraisemblance=R(clients.sum() / durees.sum()), carres=R(clients @ durees / (durees @ durees)), ecarts=A([np.sqrt(0.8 / durees.sum()), np.sqrt(0.8 * np.sum(durees**3.0)) / np.sum(durees**2.0)])),
    simulateur=simulateur, reecrire=reecrire,
    fisher=dict(six=R(fisher(t6), 1), six_mesure=R(fisher(t6, tau6), 1), dix_heures=R(fisher(np.full(6, 10.0)), 1), un=[[h, R(fisher([h]), 2)] for h in (0, 1, 2, 5, 10, 20)]),
    series=dict(six=series(t6, [2026, 48, 1]), dix_heures=series(np.full(6, 10.0), [2026, 48, 2])),
    couverture=couv, dehors8=faux, decalages=decalages, plat_inverse=plat_inverse,
), ensure_ascii=False))
