import dis
import sys
import numpy as np

def noeud(T, i, j, r):
    return T[i][j] + r * (T[i][j-1] + T[i][j+1]
                          + T[i-1][j] + T[i+1][j] - 4 * T[i][j])

noms = [k.opname for k in dis.get_instructions(noeud)]
print(len(noms), noms.count("BINARY_SUBSCR"), noms.count("BINARY_OP"))

T = np.full((5, 6), 20.0)
print(sys.getsizeof(20.0), T.itemsize)
