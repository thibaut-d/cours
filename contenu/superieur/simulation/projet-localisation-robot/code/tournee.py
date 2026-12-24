import numpy as np

deg = np.pi / 180
BALISES = np.array([[0, 0], [12, 0], [12, 8], [0, 8]], float)
VOIE, DEPART = 0.5, np.array([6, 1.5, 0])  # entre les roues ; x, y, cap prévus
SD, SA, SG, SB = 0.2, 3 * deg, 0.3 * deg, 0.5 * deg  # distance, direction, gyroscope, biais
METRES = np.array([3, 1.57, 3, 1.57, 6, 1.57, 3, 1.57, 3])  # lignes droites et virages
TOUR = np.repeat([0, 1, 0, 1, 0, 1, 0, 1, 0], np.round(METRES / 0.05).astype(int))


def plie(a):
    return np.arctan2(np.sin(a), np.cos(a))


def tournee(graine=2026, incidents=True):
    """60 s à 0,5 m/s. Rend la vérité, puis les relevés : roues, gyroscope, balises, balises vues."""
    rng = np.random.default_rng(graine)
    x = DEPART + rng.normal(size=3) * [0.2, 0.2, 5 * deg]
    biais, usure = rng.normal(0, SB), rng.normal(0, 0.01, 2)  # fixes, inconnus du filtre
    X, roues, gyro, Z, vus = [], [], [], [], np.ones((60, 4), bool)
    for k in range(60):
        s, dcap = 0.05 * (1 + rng.normal(0, 0.05)), rng.normal(0, 0.001)
        virage = 0.05 * TOUR[np.arange(10 * k, 10 * k + 10) % len(TOUR)] + dcap
        for v in virage:  # dix petits pas par seconde
            x = x + [s * np.cos(x[2] + v / 2), s * np.sin(x[2] + v / 2), v]
        tourne, balises = virage.sum(), BALISES.copy()
        r = 10 * s + VOIE / 2 * tourne * np.array([-1, 1])
        r = r * (1 + usure) + rng.normal(0, 0.01, 2)
        if incidents and 15 <= k < 18:
            r[1] += 0.3  # la roue droite patine
        if incidents and k >= 45:
            balises[2, 0] -= 1.5  # un chariot pousse la balise 3
        if incidents and 25 <= k < 40:
            vus[k, 1:] = False  # des bâches couvrent trois balises
        e = balises - x[:2]
        z = np.stack([np.hypot(*e.T), np.arctan2(e[:, 1], e[:, 0]) - x[2]], 1)
        z = z + rng.normal(size=(4, 2)) * [SD, SA]
        X.append(x), roues.append(r)
        gyro.append(tourne + biais + rng.normal(0, SG))
        Z.append(np.stack([z[:, 0], plie(z[:, 1])], 1))
    return np.array(X), np.array(roues), np.array(gyro), np.array(Z), vus


if __name__ == "__main__":
    X, roues, gyro, Z, vus = tournee()
    for k in (0, 16, 30, 59):
        droite, tour = roues[k].mean(), (roues[k, 1] - roues[k, 0]) / VOIE
        lus = "  ".join(f"{d:.2f} m {a / deg:z4.0f}°" for d, a in Z[k][vus[k]])
        print(f"{k + 1:2d} s  {droite:.2f} m  roues {tour / deg:z5.1f}°  gyro {gyro[k] / deg:z5.1f}°")
        print(f"      {lus}")
