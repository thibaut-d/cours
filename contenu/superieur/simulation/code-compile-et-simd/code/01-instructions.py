import dis
import sys
import numpy as np

def noeud(T, i, j, r):
    return T[i][j] + r * (T[i][j-1] + T[i][j+1]
                          + T[i-1][j] + T[i+1][j] - 4 * T[i][j])

noms = [k.opname + k.argrepr for k in dis.get_instructions(noeud)]
lectures = [n for n in noms if n in ("BINARY_SUBSCR", "BINARY_OP[]")]
calculs = [n for n in noms if n in ("BINARY_OP+", "BINARY_OP-", "BINARY_OP*")]
print(len(noms), len(lectures), len(calculs))

T = np.full((5, 6), 20.0)
print(sys.getsizeof(20.0), T.itemsize)
