from math import exp

film = 1 / (8 * 20)
isolant = 0.07 / (0.04 * 20)
beton = 0.20 / (1.6 * 20)
R = film + isolant + beton
G = 1 / R + 10 + 20
C = 1440 * 1000
tau = C / G
print(f"R = {R:.3f} K/W   G = {G:.0f} W/K   tau = {tau / 3600:.0f} h")

for h in [0, 2, 5, 10, 20, 40]:
    T = 5 + (20 - 5) * exp(-h * 3600 / tau)
    print(f"{h:2} h : {T:5.2f} °C")
