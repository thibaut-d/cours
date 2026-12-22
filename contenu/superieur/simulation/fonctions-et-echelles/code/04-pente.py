from math import log10

a = [0.387, 0.723, 1, 1.52, 5.20, 9.57, 19.17, 30.18]
T = [0.241, 0.615, 1, 1.88, 11.9, 29.4, 83.7, 163.7]

def pente(i, j):
    return log10(T[j] / T[i]) / log10(a[j] / a[i])

for i in range(7):
    print(f"{a[i]:6.3f} -> {a[i + 1]:6.3f} : {pente(i, i + 1):.2f}")
print(f"{a[0]:6.3f} -> {a[7]:6.3f} : {pente(0, 7):.3f}")
