from cmath import exp, phase

m, c, k = 1, 2, 100
s = (-c + (c * c - 4 * m * k + 0j) ** 0.5) / (2 * m)
Z = 5 + 1j * 5 * s.real / s.imag
print(f"s = {s:.2f}, Z = {Z:.3f} cm")
print(f"|Z| = {abs(Z):.2f} cm, phase {phase(Z):.3f} rad")

for t in [0, 0.2, 0.4, 0.631, 1, 2]:
    z = Z * exp(s * t)
    x, v, a = z.real, (s * z).real, (s * s * z).real
    print(f"{t:.3f} s {x:6.2f} cm {v:7.2f} cm/s {abs(m*a + c*v + k*x):5.2f}")
