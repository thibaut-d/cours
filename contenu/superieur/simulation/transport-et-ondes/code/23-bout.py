import numpy as np

N, Co, dx = 100, 0.8, 0.02
x = np.arange(N + 1) * dx

def back(end, w):
    f = lambda s: 2 * np.exp(-((s - 1) / w) ** 2)
    old, y = f(x), f(x - Co * dx)
    for n in range(1, round(0.1 * 20 / (Co * dx))):
        new = np.zeros(N + 1)
        new[1:-1] = 2 * y[1:-1] - old[1:-1] + Co**2 * (y[2:] - 2 * y[1:-1] + y[:-2])
        if end == 2:
            new[-1] = 2 * y[-1] - old[-1] + 2 * Co**2 * (y[-2] - y[-1])
        if end == 3:
            new[-1] = y[-1] - Co * (y[-1] - y[-2])
        old, y = y, new
    return y[abs(y).argmax()]

for end in (1, 2, 3):
    print(end, *(f"{back(end, w):8.3f} cm" for w in (0.2, 0.05)))
