rho, c, lam = 2500, 800, 1.6   # kg/m³, J/(kg·K), W/(m·K)
S, dx = 20, 0.01               # m², m
T = [20, 20, 20, 19, 12]       # °C

def flux(gauche, droite):
    return lam * S * (gauche - droite) / dx

for i in range(1, 4):
    entre = flux(T[i - 1], T[i])
    sort = flux(T[i], T[i + 1])
    reste = entre - sort
    vitesse = reste / (rho * c * S * dx)
    print(f"{T[i]} °C : {entre:6.0f} - {sort:6.0f} = {reste:7.0f} W   {60 * vitesse:z6.2f} °C/min")
