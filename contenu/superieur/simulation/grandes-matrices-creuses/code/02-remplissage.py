def remplir(voisins, ordre=None):  # nombres non nuls de G
    v = {i: set(s) for i, s in voisins.items()}
    total = 0
    while v:  # sans ordre donné : le point qui a le moins de voisins
        k = min(v, key=lambda i: len(v[i])) if ordre is None else ordre[len(voisins) - len(v)]
        amis = v.pop(k)
        total += 1 + len(amis)
        for i in amis:  # éliminer k relie tous ses voisins entre eux
            v[i] = (v[i] | amis) - {i, k}
    return total

n = 200
fleche = {0: range(1, n)} | {i: [0] for i in range(1, n)}
print(remplir(fleche, range(n)), remplir(fleche, range(n - 1, -1, -1)))

N = 30
plaque = {(l, c): [(a, b) for a, b in ((l-1, c), (l+1, c), (l, c-1), (l, c+1))
                   if 0 <= a < N and 0 <= b < N] for l in range(N) for c in range(N)}
print(remplir(plaque, sorted(plaque)), remplir(plaque))
