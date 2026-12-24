import numpy as np
from scipy.integrate import solve_ivp
from donnees import NOMS, V, X
from forces import acc, angle

# JPL Horizons, DE441, 1er janvier 2100 à 12 h (TDB) : depuis le Soleil, ua
JPL = np.array([
    [0, 0, 0],
    [0.2475113, -0.3478859, -0.0511186],
    [0.6842481, 0.2373629, -0.0361293],
    [-0.1660593, 0.9692423, -0.0002171],
    [0.6035099, 1.3841621, 0.0143449],
    [-5.3731759, -0.9120304, 0.1238896],
    [-9.1523470, -3.0816462, 0.4182563],
    [18.8644123, 6.5506733, -0.2196428],
    [-29.0596661, 8.2336690, 0.5002351]])


def pentes(t, u):
    x, v = u.reshape(2, 9, 3)
    return np.concatenate([v, acc(x)]).ravel()


def lointain(ans, tolerance, x=X, v=V):
    u = np.concatenate([x, v]).ravel()
    s = solve_ivp(pentes, (0, ans), u, method="DOP853",
                  rtol=tolerance, atol=tolerance)
    return s.y[:27, -1].reshape(9, 3), s.nfev


if __name__ == "__main__":
    x, n = lointain(100, 1e-12)
    print(f"DOP853 : {round(n / 100, -2):.0f} forces/an, 100 ans")
    for nom, e in zip(NOMS[1:], angle(x, JPL)):
        print(f"{nom:10s} {e:.4f}°")
