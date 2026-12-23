import numpy as np

T = np.arange(10, 31, 2.5)  # étalon, °C
x = np.array([10.17, 12.73, 15.17, 17.83, 20.33, 22.81, 25.34, 27.89, 30.39])

A = np.column_stack([np.ones(9), T])
(a, b), *_ = np.linalg.lstsq(A, x)
residus = x - (a + b * T)
s = np.sqrt(np.sum(residus**2) / (9 - 2))
print(f"a = {a:.3f} °C, b = {b:.4f}, s = {s:.3f} °C")
for r in residus:
    print(f"{r:+.2f}", end=" ")
print("°C")
for lecture in (15.0, 20.3, 25.0):
    print(f"{lecture:.1f} -> {(lecture - a) / b:.2f} °C")
