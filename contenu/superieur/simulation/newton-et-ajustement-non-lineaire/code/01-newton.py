import numpy as np

t = np.arange(6.0)  # heures
y = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])  # °C

def etude(tau):  # somme des carres, pente, courbure
    e = 15 * np.exp(-t / tau)
    r = y - 5 - e
    m1 = e * t / tau**2  # derivee du modele
    m2 = m1 * (t / tau**2 - 2 / tau)  # derivee seconde
    return r @ r, -2 * r @ m1, 2 * m1 @ m1 - 2 * r @ m2

for tau in (8.0, 20.0):
    for tour in range(5):
        S, pente, courbure = etude(tau)
        print(f"{tour}  {tau:7.4f} h  {S:6.3f}  {pente:z6.3f}  {courbure:z6.3f}")
        tau = tau - pente / courbure
    print()
