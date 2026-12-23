import numpy as np

hasard = np.random.default_rng(2026)
n = 10_000
G = hasard.normal(40, 4, n)
Q = hasard.uniform(100, 300, n)
T_d = hasard.normal(5, 1.5, n)
P = np.maximum(0, G * (20 - T_d) - Q)
facture = np.sort(0.144 * P)

print(f"{facture.mean():.1f} € ± {1.96 * facture.std(ddof=1) / np.sqrt(n):.1f} €")
print(f"s = {facture.std(ddof=1):.1f} €")
for part in (0.025, 0.5, 0.975):
    ecart = 1.96 * np.sqrt(n * part * (1 - part))
    rangs = [round(n * part - ecart), round(n * part), round(n * part + ecart)]
    a, q, b = facture[np.array(rangs) - 1]
    print(f"{100 * part:4.1f} % : {q:5.1f} €   [{a:5.1f} ; {b:5.1f}] €")
