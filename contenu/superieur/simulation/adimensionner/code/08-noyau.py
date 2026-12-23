from fractions import Fraction

def groupes(noms, A):                      # lignes de A : kg, m, s
    noms, pivots = noms.split(), []
    A = [[Fraction(v) for v in ligne] for ligne in A]
    for j in range(len(noms)):             # une colonne par grandeur
        r = len(pivots)
        for i in [i for i in range(r, 3) if A[i][j]][:1]:
            A[r], A[i] = A[i], A[r]
            A[r] = [v / A[r][j] for v in A[r]]
            for k in {0, 1, 2} - {r}:
                A[k] = [a - A[k][j] * b for a, b in zip(A[k], A[r])]
            pivots.append(j)
    print(len(noms), "-", len(pivots), "=", len(noms) - len(pivots))
    for j in [j for j in range(len(noms)) if j not in pivots]:
        print("  ", noms[j], *[f"{noms[p]}^({-A[r][j]})" for r, p in enumerate(pivots) if A[r][j]])

groupes("ρ v D F η", [[1, 0, 0, 1, 1], [-3, 1, 1, 1, -1], [0, -1, 0, -2, -1]])
groupes("ρ v η F", [[1, 0, 1, 1], [-3, 1, -1, 1], [0, -1, -1, -2]])
groupes("p F d", [[1, 1, 0], [-1, 1, 1], [-2, -2, 0]])
groupes("g h t", [[0, 0, 0], [1, 1, 0], [-2, 0, 1]])
