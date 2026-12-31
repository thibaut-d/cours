import heapq

durees = list(range(1, 17))     # 16 zones : 1, 2, ..., 16 ms
c = 4                           # threads
print("total", sum(durees), "ideal", sum(durees) / c)

paquets = [durees[4 * k:4 * k + 4] for k in range(c)]
print("paquets", [sum(p) for p in paquets])


def file(taches):
    libres = [0] * c            # heure ou chaque thread se libere
    for d in taches:
        t = heapq.heappop(libres)
        heapq.heappush(libres, t + d)
    return sorted(libres)


print("file", file(durees))
print("file, longues d'abord", file(durees[::-1]))
