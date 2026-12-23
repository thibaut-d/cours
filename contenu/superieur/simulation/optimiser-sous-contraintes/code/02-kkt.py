import numpy as np

H = np.diag([70, 280])                    # gradient du coût : H @ p
G = np.array([[12.5, 0], [6.25, 12.5]])   # gradients de T1 et de T2
T0 = np.array([12.5, 8.75])               # T1 et T2 sans chauffage

print("  x     y      T1     T2      mu1    mu2")
for actives in ([], [0], [1], [0, 1]):
    n, A = len(actives), G[actives]
    M = np.block([[H, -A.T], [A, np.zeros((n, n))]])
    s = np.linalg.solve(M, np.r_[0, 0, 18 - T0[actives]])
    p, mu = s[:2], np.zeros(2)
    mu[actives] = s[2:]
    T = T0 + G @ p
    ok = min(T) > 18 - 1e-9 and min(mu) > -1e-9
    print("{:z.2f}  {:z.2f}  {:z6.2f} {:z6.2f}  {:z6.2f} {:z6.2f}".format(*p, *T, *mu), "OK" if ok else "--")
