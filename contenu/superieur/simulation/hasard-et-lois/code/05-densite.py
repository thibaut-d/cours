import numpy as np

mu, sigma = 20, 0.2  # °C


def f(x):
    z = (x - mu) / sigma
    return np.exp(-z**2 / 2) / (sigma * np.sqrt(2 * np.pi))


def area(a, b, n=1000):
    dx = (b - a) / n
    x = a + dx * (np.arange(n) + 0.5)
    return np.sum(f(x)) * dx


print(f"f(20) = {f(20):.2f} /°C")
for a, b in [(20, 20.2), (19.8, 20.2), (19, 21)]:
    print(f"P({a} <= X <= {b}) = {area(a, b):.4f}")
