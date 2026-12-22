import numpy as np

t = np.arange(0, 40, 10)
modele = 5 + 15 * np.exp(-t / 10)
decalage = np.array([0.0, 0.4, -0.3])
rng = np.random.default_rng(200)
bruit = rng.normal(0, 0.1, size=(4, 3))
T = (modele.reshape(4, 1) + decalage + bruit).round(1)
print(T)

moyenne = T.mean(axis=1, keepdims=True)
ecart = T - moyenne
print(moyenne.shape, ecart.shape)
print(ecart.mean(axis=0).round(2))
