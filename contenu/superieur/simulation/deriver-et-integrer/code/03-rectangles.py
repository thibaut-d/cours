def v(t):
    return 3 * t - 0.15 * t**2

for n in [5, 10, 100, 1000]:
    dt = 10 / n
    bas = haut = 0
    for i in range(n):
        bas = bas + v(i * dt) * dt
        haut = haut + v((i + 1) * dt) * dt
    print(f"dt = {dt:4} s : {bas:7.3f} < {haut:7.3f} m")
