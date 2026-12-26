import ctypes
import numpy as np

T = np.full((3, 4), 20.0)
p = T.ctypes.data_as(ctypes.POINTER(ctypes.c_double))
p[0] = 5.0
print(T[0])

attendu = np.ctypeslib.ndpointer(np.float64, ndim=2, flags="C_CONTIGUOUS")
essais = {"T": T, "float32": T.astype(np.float32), "T.T": T.T, "T[:, ::2]": T[:, ::2]}
for nom, A in essais.items():
    try:
        attendu.from_param(A)
        print(nom, "ok")
    except TypeError as e:
        print(nom, "TypeError:", e)
