import cProfile
import pstats
import numpy as np

def lire(n):
    return np.arange(n * n, dtype=float).reshape(n, n) % 256 / 4

def par_colonnes(A):
    s = 0.0
    for j in range(A.shape[1]):
        s = s + A[:, j].sum()
    return s

with cProfile.Profile() as p:
    A = lire(200)
    for h in range(5):
        s = par_colonnes(A)

profils = pstats.Stats(p).get_stats_profile().func_profiles
for nom in ["lire", "par_colonnes", "<method 'reduce' of 'numpy.ufunc' objects>"]:
    print(nom, profils[nom].ncalls)
