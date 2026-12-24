def U(d):
    s = 1 / d**6
    return 4 * (s * s - s)

def F(d):
    s = 1 / d**6
    return 24 * (2 * s * s - s) / d

print("    d      U       F  -pente")
for d in (1.0, 1.05, 2**(1/6), 1.25, 1.5, 2.5):
    e = 1e-5
    pente = (U(d + e) - U(d - e)) / (2 * e)
    print(f"{d:.3f} {U(d):z6.3f} {F(d):z7.3f} {-pente:z7.3f}")
