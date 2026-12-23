def chercher(v, x, a, b):
    if b - a == 1:
        return a, 0
    m = (a + b) // 2
    if x < v[m]:
        i, c = chercher(v, x, a, m)
    else:
        i, c = chercher(v, x, m, b)
    return i, c + 1

for n in [16, 1000, 1_000_000]:
    v = list(range(0, 3 * n, 3))
    x = v[-1]
    i, c = chercher(v, x, 0, n)
    print(n, c, v[i] == x)
