import os
import tempfile
import numpy as np


def pas(T):
    N = T.copy()
    N[1:-1, 1:-1] += 0.24 * (T[1:-1, :-2] + T[1:-1, 2:] + T[:-2, 1:-1] + T[2:, 1:-1] - 4 * T[1:-1, 1:-1])
    return N


def enregistrer(T, k):
    with open("point.tmp", "wb") as f:       # 1. écrire à côté
        np.savez(f, T=T, k=k)
        f.flush()
        os.fsync(f.fileno())                 # 2. attendre le disque
    os.replace("point.tmp", "point.npz")     # 3. renommer d'un coup


def lancer(panne=None):
    T, k = np.zeros((100, 100)), 0
    T[25:50, 25:50] = 100.0
    if os.path.exists("point.npz"):          # reprendre au dernier point
        with np.load("point.npz") as point:
            T, k = point["T"], int(point["k"])
        print("reprise au pas", k)
    while k < 1000:
        if k == panne:
            print("panne au pas", k)
            return None
        T, k = pas(T), k + 1
        if k % 300 == 0:
            enregistrer(T, k)
    return T


with tempfile.TemporaryDirectory() as dossier:
    ici = os.getcwd()
    os.chdir(dossier)
    temoin = lancer()                        # sans panne
    os.remove("point.npz")
    lancer(panne=750)
    print("identiques :", np.array_equal(lancer(), temoin))
    os.chdir(ici)
