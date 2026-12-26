from math import erf, exp, pi, sqrt

euros = 15 * 24 * 212 / 1000 * 0.20 * 10  # ce que coûte 1 W/K en dix hivers
travaux, diagnostic, reste = 2000, 150, 1.5
gain = (55 - 40) * euros - travaux        # G estimé à 55, 40 après travaux
for u in (0.2, 3.0, 5.0, 6.3):            # écart type sur G, en W/K
    s = euros * sqrt(max(0, u**2 - reste**2))
    if s:                                 # gain moyen si l’on choisit après
        t = gain / s
        apres = gain * (1 + erf(t / sqrt(2))) / 2 + s * exp(-t * t / 2) / sqrt(2 * pi)
    else:
        apres = gain
    choix = 1 if gain > apres - diagnostic else 2
    print(f"u = {u} | 1 : {gain:.0f} € | 2 : {apres - diagnostic:.0f} € -> {choix}")
