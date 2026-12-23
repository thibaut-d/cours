import numpy as np

m = np.array([1, 1, -1, 1])
y = np.array([0.1, 0, -0.1, 0.1, 0, 0.1, 0.5, 0.6, -0.5, 0.4, 0, -0.1])

r = np.correlate(y, m, "valid")
v = np.convolve(y, m, "valid")
w = np.convolve(y, m[::-1], "valid")
for d in range(len(r)):
    print(f"{d} ms : {r[d]:z5.1f} {v[d]:z5.1f} {w[d]:z5.1f}")

d = np.argmax(r)
print(f"d = {d} ms, {343 * d / 1000 / 2:.2f} m")
