import numpy as np

soleil = np.array([0]*6 + [2, 5, 9, 11, 13, 14, 14, 13, 11, 9, 5, 2] + [0]*6) / 10
maison = np.array([25]*6 + [40, 70, 50, 35, 35, 35, 50, 40] + [30]*4 + [90, 110, 100, 70, 40, 30]) / 100
prix = np.array([15]*6 + [25]*12 + [40]*4 + [25]*2)

def journee(B):  # autoconsommation, batterie de B kWh, B/2 kW
    E, somme = 0.0, np.zeros(5)
    for t in range(24):
        reste = soleil[t] - maison[t]
        c = max(min(reste, B / 2, (B - E) / 0.95), 0)
        d = max(min(-reste, B / 2, 0.95 * E), 0)
        E += 0.95 * c - d / 0.95
        a, v = max(-reste - d, 0), max(reste - c, 0)
        assert abs(soleil[t] + a + d - maison[t] - v - c) < 1e-9
        somme += [a, v, c, d, prix[t] * a - 8 * v]
    return somme, E

if __name__ == "__main__":
    for B in (0, 3):
        (a, v, c, d, cout), E = journee(B)
        pertes = c - d - E
        print(f"{B} kWh : a {a:.2f}  v {v:.2f}  c {c:.2f}  d {d:.2f}  E {E:.2f}  pertes {pertes:.2f}  {cout:.1f} centimes")
