import numpy as np

v = np.arange(-16, 11) / 10  # vitesses, en m/s
FORCE = np.array([  # force rendue par le réseau, en N
    -0.98, -0.98, -0.98, -0.98, -0.98, -0.97, -0.97, -0.96, -0.96,
    -0.96, -0.97, -1.00, -1.03, -1.05, -0.98, -0.67, -0.02, 0.65,
    0.97, 1.03, 0.99, 0.95, 0.93, 0.92, 0.93, 0.95, 0.98,
])

abso, plus, fois, sur, rac = np.abs, np.add, np.multiply, np.divide, lambda x: np.sqrt(np.abs(x))
arbres = {
    "a v": "v",
    "a v |v|": (fois, "v", (abso, "v")),
    "a v³": (fois, "v", (fois, "v", "v")),
    "a v / (|v| + b)": (sur, "v", (plus, (abso, "v"), "b")),
    "a v / √(v² + b)": (sur, "v", (rac, (plus, (fois, "v", "v"), "b"))),
}

def taille(arbre):  # nombre de nœuds
    return 1 if isinstance(arbre, str) else 1 + sum(taille(s) for s in arbre[1:])

def valeur(arbre, b):
    if isinstance(arbre, str):
        return v if arbre == "v" else b + 0 * v
    return arbre[0](*(valeur(s, b) for s in arbre[1:]))

for nom, arbre in arbres.items():
    essais = []
    for b in np.arange(0.002, 0.2, 0.002):
        u = valeur(arbre, b)
        a = u @ FORCE / (u @ u)  # meilleur facteur a
        essais.append((np.sqrt(np.mean((a * u - FORCE) ** 2)), a, b))
    ecart, a, b = min(essais)
    print(f"{nom:16} {taille(arbre)} nœuds   écart {ecart:.3f} N   a = {a:.2f}" + (f"   b = {b:.3f}" if "b" in nom else ""))
