import numpy as np

def cout(x, y):  # en euros, x et y en m
    return 100*x*y + 200/x + 400/y

def gradient(x, y):  # en euros par m
    return np.array([100*y - 200/x**2, 100*x - 400/y**2])

def hessienne(x, y):  # en euros par m2
    return np.array([[400/x**3, 100], [100, 800/y**3]])

for x, y in ((2, 2), (1, 2)):
    print((x, y), cout(x, y), "€")
    print("  gradient", gradient(x, y), "€/m")
    print("  valeurs propres", np.linalg.eigvalsh(hessienne(x, y)).round(1), "€/m²")
