import numpy as np

rng = np.random.default_rng(2026)
sauts = rng.choice([-1, 1], size=(10_000, 1000))
X = np.cumsum(sauts, axis=1)  # 10 000 trajets
fin = X[:, -1]

print(f"X          {fin.mean():6.2f}")
print(f"√(X²)      {np.sqrt(np.mean(fin**2)):6.2f}")
print(f"|X|        {np.abs(fin).mean():6.2f}")
print(f"max |X|    {np.abs(X).max(axis=1).mean():6.2f}")
print(f"|X| ≤ 62   {100 * np.mean(np.abs(fin) <= 62):6.1f} %")
