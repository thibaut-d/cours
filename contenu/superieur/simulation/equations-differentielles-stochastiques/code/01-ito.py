import numpy as np

N = 2**17
hasard = np.random.default_rng(2026)
W = np.append(0, np.cumsum(hasard.normal(0, np.sqrt(1 / N), N)))
fin = W[-1]

print("     n  W(t)·ΔW  W(t+h/2)·ΔW    ΔW²")
for n in (4, 64, 1024, 65536):
    bloc = N // n
    w = W[::bloc]
    dW = np.diff(w)
    debut = np.sum(w[:-1] * dW)
    milieu = np.sum(W[bloc // 2 :: bloc] * dW)
    carres = np.sum(dW**2)
    print(f"{n:6d} {debut:8.3f} {milieu:12.3f} {carres:6.3f}")

print(f"W(1) = {fin:.3f}")
print(f"(W² - 1)/2 = {(fin**2 - 1) / 2:.3f}")
print(f"W²/2 = {fin**2 / 2:.3f}")
