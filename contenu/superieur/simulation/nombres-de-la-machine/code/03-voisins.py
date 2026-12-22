import numpy as np

for x in [1.0, 1000.0, 1e6, 1e16]:
    print(f"{x:.0e} {np.spacing(x):.1e}")

print(1e16 + 1 == 1e16)
