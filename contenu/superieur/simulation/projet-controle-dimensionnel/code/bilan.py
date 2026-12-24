import numpy as np

def bilan(h, pente=1, n=10):  # sources en µm : hauteur à ± h mm, n poses de la bague
    r3, par_mm = np.sqrt(3), 1000 * 20 / 300
    a2 = np.radians(pente) ** 2  # pente : 5 mm × (a² + b²), un écart qui varie
    return {
        "hauteur de la pièce": par_mm * h / r3,
        "hauteur de la bague": par_mm * h / r3 / np.sqrt(n),
        "flanc de la pièce": 63 * 0.05 / r3,
        "flanc de la bague": 63 * 0.05 / r3,
        "certificat de la bague": 2 / 2,
        "température, pièce": 20e3 * 11.5e-6 * 5 / r3,
        "température, bague": 20e3 * 11.5e-6 * 5 / r3,
        # écart type seul : l’étalonnage retire la moyenne ; bague : 3 fois moins, négligé
        "pente de la pièce": 5000 * a2 * np.sqrt(8 / 45),
        "bruit de l’image": 0.1,
    }

if __name__ == "__main__":
    avant, apres = bilan(0.5), bilan(0.05, 0.1)
    for nom in avant:
        print(f"{nom:24}{avant[nom]:7.2f}{apres[nom]:7.2f} µm")
    for nom, b in (("tel quel", avant), ("calé", apres)):
        u = np.sqrt(sum(x * x for x in b.values()))
        print(f"{nom:10} u = {u:5.2f}   U = {2 * u:4.1f} µm   50 / U = {50 / 2 / u:3.1f}")
