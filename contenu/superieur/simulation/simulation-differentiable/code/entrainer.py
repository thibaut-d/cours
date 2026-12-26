import numpy as np
from scipy.optimize import minimize
from solveur import aller, retour
from reseau import f, f_adjoint, reseau

rng, poids = np.random.default_rng(2026), np.array([[10.0], [1.0]])
vrai = lambda _, u: np.array([u[1], -100 * u[0] - 2 * u[1] - u[1] / np.sqrt(u[1] ** 2 + 0.01)])
suivi = aller(vrai, 0, np.array([[0.1, 0.15, 0.2], [0, 0, 0]]), 100)[0]
suivi[1:] += rng.normal(0, 0.02, (100, 2, 3)) / poids
mesures = np.concatenate([suivi[i : i + 21] for i in range(0, 100, 20)], 2)

def perte(t):
    etats, etapes = aller(f, t, mesures[0], 20)
    e, n = (etats - mesures) * poids, mesures[1:].size
    return np.sum(e**2) / n, retour(f_adjoint, t, etapes, 2 * e * poids / n)

t = minimize(perte, rng.normal(0, 1, 19), jac=True, method="L-BFGS-B", options={"maxiter": 300}).x
for v in (0.2, 0.5, 1.0):
    print(f"{v} m/s : {reseau(t, np.array([v]))[0][0]:.1f} N")
neuf = np.array([[0.17], [0.0]])
ecart = aller(f, t, neuf, 200)[0] - aller(vrai, 0, neuf, 200)[0]
print(f"départ neuf, 4 s : {1000 * np.sqrt(np.mean(ecart[:, 0] ** 2)):.1f} mm")
