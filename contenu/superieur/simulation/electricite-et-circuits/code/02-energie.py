C, vs = 1e-3, 10            # F, V

for R in [5e3, 10e3, 20e3]:  # Ω
    dt = R * C / 1000        # s
    v = fourni = chaleur = 0
    for _ in range(10_000):  # 10 tau
        i = (vs - v) / R
        fourni += vs * i * dt
        chaleur += R * i**2 * dt
        v += i * dt / C
    stock = C * v**2 / 2
    print(f"{R / 1000:2.0f} kΩ : {fourni:.3f} J = {stock:.3f} J + {chaleur:.3f} J")
