from math import log2

def piece(dt, seuil):
    T = 20.0
    for n in range(round(10 / dt)):
        essai = T
        while True:
            nouveau = T + dt * (5 - essai) / 10
            ecart, essai = abs(nouveau - essai), nouveau
            if ecart < seuil:
                break
        T = essai
    return T

for seuil in [0.3, 0.1, 0.01, 0.001]:
    a, b, c = [piece(dt, seuil) for dt in (2, 1, 0.5)]
    p = log2((a - b) / (b - c))
    print(f"{seuil:5} {a:.3f} {b:.3f} {c:.3f}  p = {p:.2f}")
