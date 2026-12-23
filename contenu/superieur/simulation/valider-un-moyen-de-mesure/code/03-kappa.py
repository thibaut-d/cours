def accord(defauts, vus=0.90, fausses=0.03):
    """Deux juges de même qualité, indépendants pour une pièce donnée."""
    deux = defauts * vus**2 + (1 - defauts) * fausses**2
    aucun = defauts * (1 - vus) ** 2 + (1 - defauts) * (1 - fausses) ** 2
    rejet = defauts * vus + (1 - defauts) * fausses
    p_o, p_e = deux + aucun, rejet**2 + (1 - rejet) ** 2
    return p_o, p_e, (p_o - p_e) / (1 - p_e), deux / rejet

for defauts in (0.50, 0.20, 0.02):
    p_o, p_e, kappa, rejets = accord(defauts)
    print(f"{100 * defauts:3.0f} %   p_o {p_o:.3f}   p_e {p_e:.3f}   kappa {kappa:.2f}   {100 * rejets:.0f} %")
