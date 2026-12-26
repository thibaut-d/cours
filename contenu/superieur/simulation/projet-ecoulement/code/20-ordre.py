from math import log2

calculs = {8: 0.15023, 16: 0.14932, 32: 0.14832, 64: 0.14779,
           12: 0.14989, 24: 0.14866, 48: 0.14797}

for n in 8, 12, 16:
    a, b, c = (calculs[k] for k in (n, 2 * n, 4 * n))
    p = log2((b - a) / (c - b))
    if p < 0.5:
        print(n, 2 * n, 4 * n, f"{p:.2f}")
        continue
    zero = c + (c - b) / (2**p - 1)
    gci = 3 * abs(c - b) / (2**p - 1)
    print(n, 2 * n, 4 * n, f"{p:.2f} {zero:.4f} {gci:.4f}")
