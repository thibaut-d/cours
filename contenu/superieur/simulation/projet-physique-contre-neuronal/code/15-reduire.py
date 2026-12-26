def grille(N):  # une inconnue par point, liée à ses deux voisines
    return 76 * (N + 1) + 10
def reduit(k, m):  # k formes toutes liées entre elles, cire calculée en m points
    tour = 2 * k**2 * m + 5 * k * m + 17 * m + 2 * k**3 / 3 + 4 * k**2 + 3 * k
    return round(2 * tour + 4 * k * m + 14 * m + 2 * k**2 + 7 * k + 10)
print("cases  opérations par pas")
for N in (4, 8, 24, 1000):
    print(f"{N:5d} {grille(N):7d}")
print("formes, points")
for k, m in ((2, 3), (3, 4), (4, 6), (6, 8)):
    print(f"{k:3d} {m:3d} {reduit(k, m):6d}")
