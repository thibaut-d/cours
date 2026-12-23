import numpy as np

def F(q, k=0.01326, dt=0.01):
    a = np.radians(q[0])
    p, v = np.zeros(2), q[1] * np.array([np.cos(a), np.sin(a)])
    for _ in range(200):
        p, v = p + v * dt, v - (k * np.hypot(*v) * v + [0, 9.81]) * dt
    return p - [35, 2]

def J(q, h=0.01):
    da, dv = np.array([h, 0]), np.array([0, h])
    c1 = (F(q + da) - F(q - da)) / (2 * h)
    c2 = (F(q + dv) - F(q - dv)) / (2 * h)
    return np.column_stack([c1, c2])

q = np.array([30.0, 25.0])
for n in range(3):
    print(f"{n} : {q[0]:.3f} deg {q[1]:.3f} m/s {np.hypot(*F(q)):.5f} m")
    q = q + np.linalg.solve(J(q), -F(q))
