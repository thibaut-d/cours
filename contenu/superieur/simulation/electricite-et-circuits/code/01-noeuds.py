import numpy as np

R1, R2, R3 = 1, 2, 2     # kΩ
v1, v2 = 12, 4           # V

M = np.array([[1, 1, -1], [R1, 0, R3], [0, R2, R3]])
b = np.array([0, v1, v2])
i1, i2, i3 = np.linalg.solve(M, b)
print(f"i1 = {i1:z.2f}   i2 = {i2:z.2f}   i3 = {i3:z.2f} mA")

print(f"i1 + i2 - i3 = {i1 + i2 - i3:z.2f} mA")
fourni = v1 * i1 + v2 * i2
recu = R1 * i1**2 + R2 * i2**2 + R3 * i3**2
print(f"v·i : {fourni:.1f} mW   R·i² : {recu:.1f} mW")
