import numpy as np

n = 1_000_000
rng = np.random.default_rng(200)
t = np.linspace(0, 30, n)
T = 5 + 15 * np.exp(-t / 10) + rng.normal(0, 0.2, size=n)

froid = T < 10
print(T.size)
print(f"{T.mean():.2f} °C")
print(f"{100 * froid.mean():.1f} %")
