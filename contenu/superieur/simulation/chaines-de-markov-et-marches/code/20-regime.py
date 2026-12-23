import numpy as np

meteo = np.array([[0.8, 0.4, 0.0], [0.2, 0.4, 0.2], [0.0, 0.2, 0.8]])
ronde = np.array([[0, 0, 1], [1, 0, 0], [0, 1, 0]])

for M in [meteo, ronde]:
    val, V = np.linalg.eig(M)
    k = np.argmin(np.abs(val - 1))
    pi = V[:, k].real / V[:, k].real.sum()
    print("|val| =", np.sort(np.abs(val))[::-1].round(3))
    print("π     =", pi.round(3))
    for n in [30, 31, 32]:
        p = np.linalg.matrix_power(M, n) @ [1, 0, 0]
        print(f"{n}    ", p.round(3))
