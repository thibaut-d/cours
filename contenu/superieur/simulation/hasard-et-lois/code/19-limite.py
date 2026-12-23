from math import comb, exp, factorial

m = 4  # 0.8 /min * 5 min


def binomial(n, p, k):
    return comb(n, k) * p**k * (1 - p) ** (n - k)


print("     n   P(0)   P(4)   P(8)")
for n in [10, 100, 1000, 10000]:
    row = [binomial(n, m / n, k) for k in (0, 4, 8)]
    print(f"{n:6d}", *[f"{p:.4f}" for p in row])

row = [m**k / factorial(k) * exp(-m) for k in (0, 4, 8)]
print("     ∞", *[f"{p:.4f}" for p in row])
