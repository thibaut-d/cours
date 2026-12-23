import numpy as np
from calage import CONTROLER, P, Td, residus
from pas import simuler
from reseau import logement
from semaine import consigne

for q in ([80, 30], [70, 32]):  # plans, puis réglage
    r = residus(q, 0, CONTROLER)
    voulu, Q = consigne(np.arange(1, 193)), np.full((192, 3, 1), 200)
    p = simuler(*logement(*q), Td, voulu, Q, 3600)[1]
    calcule, releve = p[CONTROLER].sum() / 1000, P[CONTROLER].sum() / 1000
    print(q, f"{np.sqrt((r**2).mean()):.2f} °C  {calcule:.0f} et {releve:.0f} kWh  {100 * (calcule / releve - 1):+.1f} %")
