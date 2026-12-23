from math import exp

for N in [5, 10, 20, 40]:
    h = 1 / N
    y = 1
    for n in range(N):
        y = y + h * (-y)
    v, w = 1, exp(-h)
    for n in range(N - 1):
        v, w = w, -4 * w + 5 * v + h * (4 * (-w) + 2 * (-v))
    E1 = abs(y - exp(-1))
    E2 = abs(w - exp(-1))
    print(f"{h:5}   {E1:.4f}   {E2:.1e}")
