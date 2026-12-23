import numpy as np


def moyenne(graine):    # °C
    rng = np.random.default_rng(graine)
    return rng.normal(10.52, 0.2, size=10).mean()


for graine in (24, 24, 25):
    print(graine, f"{moyenne(graine):.2f} °C")
