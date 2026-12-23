import numpy as np

def cout(p):
    return 100*p[0]*p[1] + 200/p[0] + 400/p[1]

def gradient(p):
    return np.array([100*p[1] - 200/p[0]**2, 100*p[0] - 400/p[1]**2])

alpha = 0.001  # pas, en m2 par euro
p = np.array([2.0, 2.0])
for tour in range(101):
    if tour in (0, 1, 2, 5, 10, 20, 50, 100):
        print(f"{tour:3d}  x={p[0]:.3f} m  y={p[1]:.3f} m  {cout(p):.2f} €")
    p = p - alpha * gradient(p)
