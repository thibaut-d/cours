import numpy as np
from scipy.stats import t

x = np.array([20.1, 19.8, 20.3, 20.2, 20.1])  # °C
n = len(x)
mean = x.mean()
s = x.std(ddof=1)  # divides by n - 1
error = s / np.sqrt(n)
q = t.ppf(0.975, n - 1)

print(f"mean = {mean:.2f} °C")
print(f"s = {s:.3f} °C, s/√n = {error:.3f} °C")
print(f"q = {q:.3f}")
print(f"{mean - q * error:.2f} to {mean + q * error:.2f} °C")
