def flux(lam, S, T1, T2, L):
    pente = (T2 - T1) / L
    return -lam * S * pente

for lam in [1.6, 0.04]:
    for T1, T2 in [(20, 5), (5, 20)]:
        phi = flux(lam, 20, T1, T2, 0.20)
        print(f"{lam:4} W/(m·K) : {T1:2} | {T2:2} °C   {phi:+7.0f} W")
