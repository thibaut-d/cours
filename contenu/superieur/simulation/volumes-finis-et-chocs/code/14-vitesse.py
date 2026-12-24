import numpy as np


def Q(r):
    return r * (120 - 0.9 * r)


def front(r, dx):  # place du saut, en km, comptée depuis le départ
    return ((r - 60) / (20 - 60)).sum() * dx - 1


for dx in (0.1, 0.05, 0.025):
    A = np.where(np.arange(round(5 / dx)) < round(1 / dx), 20.0, 60.0)
    B = A.copy()
    dt = dx / 84  # Co = 1 : 84 km/h, la plus grande vitesse d’onde
    for n in range(round(0.05 / dt)):  # 0,05 h, soit 3 min
        a, b = np.r_[20, A[:-1]], np.r_[20, B[:-1]]  # voisins de gauche
        A = A - dt / dx * (Q(A) - Q(a))
        B = B - dt / dx * (120 - 1.8 * B) * (B - b)
    t = round(0.05 / dt) * dt
    print(f"{1000 * dx:4.0f} m  {front(A, dx) / t:5.1f}  {front(B, dx) / t:5.1f} km/h")
