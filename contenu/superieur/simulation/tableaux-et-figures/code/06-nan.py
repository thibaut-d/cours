import numpy as np
from io import StringIO

texte = """t (h),B (°C)
0,
10,11.0
20,7.3
30,6.3"""
M = np.genfromtxt(StringIO(texte), delimiter=",", skip_header=1)
B = M[:, 1]
print(B)
print(B.mean())
print(np.isnan(B).sum())
print(np.nanmean(B).round(2))
