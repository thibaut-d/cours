m, c, dT, P = 1440, 1000, 10, 600  # kg, J/(kg K), K, W

exact = m * c * dT / P
estime = 1e3 * 1e3 * 1e1 / 1e3
print(f"{estime:.0f} s = {estime / 3600:.1f} h")
print(f"{exact:.0f} s = {exact / 3600:.1f} h")
print(f"x {exact / estime:.1f}")
