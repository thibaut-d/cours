v_max, bits = 3.3, 10
q = v_max / 2**bits  # V

def tension(T):
    return 0.5 + 0.01 * T

def code(v):
    c = round(v / q)
    return min(max(c, 0), 2**bits - 1)

def affichage(c):
    return (c * q - 0.5) / 0.01

print(f"q = {1000 * q:.2f} mV = {q / 0.01:.2f} °C")
for T in (20.10, 20.20, 20.30, 20.40, 20.50):
    v = tension(T)
    c = code(v)
    print(f"{T:.2f} °C -> {v:.3f} V -> {c} -> {affichage(c):.1f} °C")
