import numpy as np

m, c = 1000, 8                  # lignes de la plaque, threads
lignes = np.arange(1, m - 1)    # les bords ne changent pas
bandes = np.array_split(lignes, c)
for b in bandes:
    print(b[0], b[-1], len(b))
print(sum(len(b) for b in bandes), len(lignes))
