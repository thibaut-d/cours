"""Valeurs de référence de la leçon « Mesurer la performance et comprendre la mémoire ».

Écrites dans src/lib/simulateurs/references/mesurer-la-performance.json par :
node scripts/verifier-code.mjs --ecrire mesurer-la-performance
Autre chemin que celui du site : aucun cache n’est simulé. Une ligne manque si, depuis sa dernière lecture, au moins
`voies` autres lignes du même ensemble ont été lues (distance de réutilisation). Aucun temps mesuré ici.
"""
import json


def defauts(places, m, voies=None):
    voies = voies or m
    ensembles = m // voies
    derniere, total = {}, 0
    suites = [[] for _ in range(ensembles)]
    for p in places:
        ligne = p // 8
        suite = suites[ligne % ensembles]
        if ligne in derniere:
            autres = set()
            for x in reversed(suite[derniere[ligne] + 1 :]):
                autres.add(x)
                if len(autres) == voies:
                    break
            total += len(autres) >= voies
        else:
            total += 1
        derniere[ligne] = len(suite)
        suite.append(ligne)
    return total


def transposer(n, b):
    for i0 in range(0, n, b):
        for j0 in range(0, n, b):
            for i in range(i0, i0 + b):
                for j in range(j0, j0 + b):
                    yield i * n + j
                    yield n * n + j * n + i


def multiplier(n, b):
    for i0 in range(0, n, b):
        for j0 in range(0, n, b):
            for k0 in range(0, n, b):
                for i in range(i0, i0 + b):
                    for j in range(j0, j0 + b):
                        yield 2 * n * n + i * n + j
                        for k in range(k0, k0 + b):
                            yield i * n + k
                            yield n * n + k * n + j


parcours = [
    {"n": n, "lignes": defauts([i * n + j for i in range(n) for j in range(n)], 8),
     "colonnes": defauts([i * n + j for j in range(n) for i in range(n)], 8)}
    for n in (8, 16, 24)
]
blocs = [{"bloc": b, "cache": m, "defauts": defauts(transposer(64, b), m)} for m in (16, 32, 64) for b in (4, 8, 16, 32, 64)]
# Plus petit cache qui suffit à un bloc de côté b (multiple de 8) : la règle b + b/8 + 1.
regle = []
for n, b in ((64, 8), (64, 16), (64, 32), (96, 16), (96, 48), (128, 64)):
    juste, trop_peu = (defauts(transposer(n, b), b + b // 8 + k) for k in (1, 0))
    regle.append([n, b, juste == n * n // 4, trop_peu > n * n // 4])
conflits = {str(n): [defauts([i * n + j for j in range(8) for i in range(600)], 768, v) for v in (12, 768)] for n in (4096, 4104)}
main = [defauts([8 * x for x in s], 2) for s in ([0, 1, 0, 2, 0, 1], [0, 1, 2, 0, 1, 2])]
print(json.dumps({
    "parcours": parcours,
    "blocs": blocs,
    "regle": regle,
    "conflits": conflits,
    "main": main,
    "produit": {"sans": defauts(multiplier(64, 64), 32), "blocs_8": defauts(multiplier(64, 8), 32)},
}, ensure_ascii=False, indent=1))
