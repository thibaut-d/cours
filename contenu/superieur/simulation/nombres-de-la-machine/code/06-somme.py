import numpy as np

x = np.full(100000, 0.1, dtype=np.float32)
simple = s = c = np.float32(0)

for v in x:
    simple = simple + v
    y = v - c
    n = s + y
    c = (n - s) - y
    s = n

print(f"{simple:.4f} s")
print(f"{np.sum(x):.4f} s")
print(f"{s:.4f} s")
