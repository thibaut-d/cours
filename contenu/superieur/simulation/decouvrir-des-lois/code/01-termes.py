import numpy as np
from scipy.integrate import solve_ivp

def loi(t, u):  # accélération en m/s², pour 1 kg
    return u[1], -100 * u[0] - 2 * u[1] - 1000 * u[0] ** 3

x, v = solve_ivp(loi, (0, 2), [0.20, 0], t_eval=np.linspace(0, 2, 101), rtol=1e-9, atol=1e-12).y
for unite, k in (("m", 1), ("cm", 100)):
    for terme, colonne, coef in (("x", k * x, 100), ("v", k * v, 2), ("x³", (k * x) ** 3, 1000 / k**2)):
        taille = np.sqrt(np.mean(colonne**2))
        print(f"{unite:2}  {terme:2}  coefficient {coef:6.1f}   contribution {coef * taille / k:.1f} m/s²")

t = np.linspace(0, 0.6, 61)  # ressort sans frottement : x = A cos 10t
for amplitudes in ([0.10], [0.10, 0.20]):
    x = np.concatenate([A * np.cos(10 * t) for A in amplitudes])
    v = np.concatenate([-10 * A * np.sin(10 * t) for A in amplitudes])
    colonnes = np.array([c / np.linalg.norm(c) for c in (x, x**3, x * v**2)])
    s = np.linalg.svd(colonnes, compute_uv=False)
    print(len(amplitudes), "amplitude(s) :", f"{s[-1] / s[0]:.2f}")
