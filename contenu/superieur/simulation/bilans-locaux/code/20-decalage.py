v, dx = 0.1, 0.5               # m/s, m

def avance(T, dt, pas):
    for _ in range(pas):
        amont = [0] + T[:-1]   # la case d'avant
        T = [t + v * dt / dx * (a - t) for t, a in zip(T, amont)]
    return T

depart = [0, 4, 10, 4, 0, 0, 0, 0, 0, 0]
for dt, pas in [(0, 0), (5, 4), (2.5, 8)]:
    T = avance(depart, dt, pas)
    print(f"{dt:3} s x {pas} :", " ".join(f"{t:4.1f}" for t in T), f"  {sum(T):.0f}")
