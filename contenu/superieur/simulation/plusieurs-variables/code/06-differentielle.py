def f(x, y):
    return 1000 + 10 * x**3 + 30 * x * y**2 - 150 * x - 120 * y

for d in [0.1, 0.01, 0.001]:
    vrai = f(2 + d, 2 + d) - f(2, 2)
    df = 90 * d + 120 * d
    print(f"{d} km : {vrai:.5f} m, {df:.5f} m, {vrai - df:.5f} m")
