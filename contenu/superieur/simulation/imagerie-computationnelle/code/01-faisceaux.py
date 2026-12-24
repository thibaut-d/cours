import numpy as np
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

r = np.random.default_rng([2026, 83, 1])
X = r.uniform(-100, 100, (30, 3))
X[:2] = [-50, 0, 0], [50, 0, 0]
cams = [[*np.radians([10, a, 0]), 0, 0, 600] for a in range(-50, 51, 20)]
vrai = np.r_[np.ravel(cams), X.ravel()]
def voir(v):
    c, X = v[:36].reshape(6, 6), v[36:].reshape(30, 3)
    Y = np.array([Rotation.from_rotvec(k[:3]).apply(X) + k[3:] for k in c])
    return 800 * Y[..., :2] / Y[..., 2:]
def longueur(v):
    a, b, c, d = v[36:48].reshape(4, 3)
    return 100 * np.linalg.norm(d - c) / np.linalg.norm(b - a)
pas = np.r_[np.tile([0.03] * 3 + [10] * 3, 6), np.full(90, 10)]
y, v = voir(vrai) + r.normal(0, 0.5, (6, 30, 2)), vrai + pas * r.normal(0, 1, 126)
for faute, cout in ((0, "linear"), (40, "linear"), (0, "huber")):
    y[2, 3, 0] += faute
    s = least_squares(lambda v: (voir(v) - y).ravel(), v, x_scale=pas, loss=cout)
    print(f"{longueur(vrai):.1f} {longueur(v):.1f} {longueur(s.x):.1f}")
