from collections import OrderedDict

def defauts(places, m):
    cache = OrderedDict()
    d = 0
    for p in places:
        ligne = p // 8
        if ligne in cache:
            cache.move_to_end(ligne)
        else:
            d = d + 1
            if len(cache) == m:
                cache.popitem(last=False)
            cache[ligne] = True
    return d

for n in [8, 16, 24]:
    lignes = [i * n + j for i in range(n) for j in range(n)]
    colonnes = [i * n + j for j in range(n) for i in range(n)]
    print(n, n * n, defauts(lignes, 8), defauts(colonnes, 8))
