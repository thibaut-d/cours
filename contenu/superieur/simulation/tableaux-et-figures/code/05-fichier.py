import numpy as np
from pathlib import Path
from tempfile import TemporaryDirectory

mesures = np.array([
    [0, 20.0, 20.4, 19.6],
    [10, 10.5, 11.0, 10.3],
    [20, 7.0, 7.3, 6.7],
    [30, 5.7, 6.3, 5.2],
])
titres = "t (h),A (°C),B (°C),C (°C)"
with TemporaryDirectory() as dossier:
    fichier = Path(dossier) / "mesures.csv"
    np.savetxt(fichier, mesures, fmt="%.1f", delimiter=",", header=titres, encoding="utf-8")
    print(fichier.read_text(encoding="utf-8"))
    relu = np.loadtxt(fichier, delimiter=",", encoding="utf-8")
print(relu.shape, np.array_equal(relu, mesures))
