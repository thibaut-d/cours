import numpy as np

capteurs = np.array([0, 0.25, 0.5, 0.75])
u0 = np.array([3, 2, -1, 0])

branche = np.array([[0.5, 0, -0.5, 0],
                    [0, 0.5, 0, -0.5]])

def tronc(x):
    return np.array([np.cos(2 * np.pi * x), np.sin(2 * np.pi * x)])

b = branche @ u0
print("b =", b)
for x in (0, 0.125, 0.25, 0.4):
    print(f"x = {x:5.3f}   u = {b @ tronc(x):z5.2f}")
