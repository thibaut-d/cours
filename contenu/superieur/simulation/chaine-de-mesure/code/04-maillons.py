def parts(capteur=1.0, bits=10, n=1, tau=60):
    q = 3.3 / 2**bits / 0.01  # °C
    pente = 1.5 / 3600  # °C/s
    return [capteur, q / 2, 2 * 0.1 / n**0.5, tau * pente]

essais = {
    "10 bits": {},
    "16 bits": dict(bits=16),
    "n = 100": dict(n=100),
    "τ = 5 s": dict(tau=5),
    "±0.1 °C": dict(capteur=0.1),
}
for nom, choix in essais.items():
    p = parts(**choix)
    print(nom, ":", "  ".join(f"{v:.3f}" for v in p), f"-> {sum(p):.2f} °C")
