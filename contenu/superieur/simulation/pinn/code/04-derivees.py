import numpy as np

# trois neurones : pentes en x et en t, biais, poids de sortie
p, q = np.array([3.0, -2.0, 1.0]), np.array([-1.0, 0.5, 2.0])
b, v = np.array([-1.0, 0.5, 0.0]), np.array([0.8, -0.6, 0.4])

def u(x, t):
    return np.tanh(p * x + q * t + b) @ v

h = np.tanh(p * 0.4 + q * 0.3 + b)  # au point x = 0,4 et t = 0,3
u_t = (1 - h**2) * q @ v
u_xx = -2 * h * (1 - h**2) * p**2 @ v
print(f"u_t  = {u_t:.6f}   u_xx = {u_xx:.6f}")

for d in (0.1, 0.01, 0.001):
    e1 = (u(0.4, 0.3 + d) - u(0.4, 0.3 - d)) / (2 * d) - u_t
    e2 = (u(0.4 + d, 0.3) - 2 * u(0.4, 0.3) + u(0.4 - d, 0.3)) / d**2 - u_xx
    print(f"d = {d:<5}  {abs(e1):.0e}  {abs(e2):.0e}")
