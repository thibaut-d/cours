import numpy as np

def assembler(liens, dehors, C):  # W/K, W/K, MJ/K
    G, b = np.zeros((len(C), len(C))), np.zeros((len(C), 1))
    for i, j, g in liens:
        G[i, i] += g
        G[j, j] += g
        G[i, j] -= g
        G[j, i] -= g
    for i, g in dehors:
        G[i, i] += g
        b[i] += g
    return G, b, 1e6 * np.array(C)[:, None]

def logement(mur=80, air=30, masse=1.34, beton=8):
    r = 1 / 160 + 1 / 320  # de l'air au milieu du béton, K/W
    liens, dehors = [(0, 3, 20), (3, 6, 20)], []
    for a in (0, 3, 6):
        liens += [(a, a + 1, 200), (a, a + 2, 1 / r)]
        dehors += [(a, air), (a + 2, 1 / (1 / mur - r))]
    return assembler(liens, dehors, [0.10, masse, beton] * 3)

if __name__ == "__main__":
    G, b, C = logement()
    print(G[:4, :4].round(1))
    print(np.allclose(G, G.T), np.allclose(G.sum(axis=1), b[:, 0]))
    P = np.zeros((9, 1))
    P[[0, 3, 6]] = 2200
    print(np.linalg.solve(G, P)[[0, 3, 6], 0].round(3), "K")
