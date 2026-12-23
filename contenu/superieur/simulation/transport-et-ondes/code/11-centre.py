import numpy as np

a = np.radians(np.arange(181))
for Co in (0.25, 0.5, 1, 1.25):
    G = 1 - Co * (1 - np.exp(-1j * a)), 1 - 1j * Co * np.sin(a)
    T = np.zeros(141)
    T[20:51] = 10
    U = T.copy()
    for n in range(round(50 / Co)):
        T[1:] = T[1:] - Co * (T[1:] - T[:-1])
        U[1:-1] = U[1:-1] - Co / 2 * (U[2:] - U[:-2])
    print(f"{Co:4.2f} |", *(f"{abs(g).max():.3f}" for g in G), "|", abs(T).max() > 100, abs(U).max() > 100)
