P_max = 100e9  # op/s
D = 20e9       # octets/s

n = 8000
N = 1_000_000
nz = 4_996_000
k = 960
b = 96
noyaux = [
    ("A[i, :]", n * n, 8 * n * n),
    ("A[:, j]", n * n, 64 * n * n),
    ("CSR", 2 * nz - N, 12 * nz + 4 * (N + 1) + 16 * N),
    ("A @ B", 2 * k**3, (k // b) ** 3 * 4 * 8 * b * b),
]
for nom, operations, octets in noyaux:
    I = operations / octets
    toit = min(P_max, I * D)
    print(f"{nom:8} {I:.4f} {toit / 1e9:.2f}", toit < P_max)
