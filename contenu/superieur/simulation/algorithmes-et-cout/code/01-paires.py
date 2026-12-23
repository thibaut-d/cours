def paires(v):
    c = 0
    ecart = abs(v[0] - v[1])
    for i in range(len(v)):
        for j in range(i + 1, len(v)):
            ecart = min(ecart, abs(v[i] - v[j]))
            c = c + 1
    return ecart, c

ecart, c = paires([20.4, 19.1, 21.5, 18.2, 19.4])
print(f"{ecart:.1f} °C {c}")

for n in [10, 100, 1000]:
    ecart, c = paires(list(range(n)))
    print(n, c)
