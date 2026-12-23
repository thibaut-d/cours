import numpy as np

t = np.arange(6.0)  # heures
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])  # °C

b, tau = 15.0, 5.0  # depart
for tour in range(6):
    e = np.exp(-t / tau)
    r = y - (5 + b * e)
    J = np.column_stack([e, b * t / tau**2 * e])
    print(f"{tour}  b={b:.3f} °C  tau={tau:.3f} h  S={r @ r:.4f} °C²")
    Q, R = np.linalg.qr(J)
    db, dtau = np.linalg.solve(R, Q.T @ r)
    b, tau = b + db, tau + dtau
