import heapq
import numpy as np
from carrefour import arrivees, departs

def simuler(dates, T, g):
    agenda = [(t, 1, i) for i, t in enumerate(dates)]
    heapq.heapify(agenda)
    file, sortie, libre = [], [], 0
    while agenda:
        t, genre, i = heapq.heappop(agenda)
        if genre == 1:  # 1 : arrivée, 2 : la ligne est libre
            file.append(i)
        if file and t % T >= g:  # rouge : attendre le vert
            heapq.heappush(agenda, (t - t % T + T, 2, -1))
        elif file and t >= libre:
            sortie.append(t)
            file.pop(0)
            reste = g - t % T  # vert encore disponible
            libre = t + 2 + (T - g if reste <= 2 else 0)
            heapq.heappush(agenda, (libre, 2, -1))
    return sortie

u = np.random.default_rng(2026).random((1, 3600))
a, n = arrivees(u, 800)
for T, g in ((60, 26), (50, 28), (60, 35)):
    d = simuler(a[0].tolist(), T, g)
    print(T, g, n[0], d == departs(a, T, g)[0].tolist())
