def j(x):
    return 9000 * x**2         # W/m², x en m

x = 0.10
for dx in [0.04, 0.02, 0.01, 0.001]:
    reste = (j(x) - j(x + dx)) / dx
    print(f"{100 * dx:4.1f} cm : {reste:7.0f} W/m³")

print(f"limite  : {-18000 * x:7.0f} W/m³")
