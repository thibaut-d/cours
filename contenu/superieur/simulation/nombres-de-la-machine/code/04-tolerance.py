from math import isclose

print(isclose(0.1 + 0.2, 0.3))

t = 0.0
for i in range(10):
    t = t + 0.1
print(isclose(t, 1.0))

print(isclose(1e-12, 0.0))
print(isclose(1e-12, 0.0, abs_tol=1e-9))
