from math import log2

def fft(N):
    return 2.5 * N * log2(N)

def solveur(N, pas):
    return pas * (8 * fft(N) + 35 * N)

def fno(w, couches, N=64, K=12):
    return couches * (2 * w * fft(N) + 8 * K * w**2 + 2 * N * w**2 + 12 * N * w)

fin, juste, reseau = solveur(256, 300), solveur(32, 3), fno(16, 3)
tours = 4000 * 20 * 3
essais = sum(fno(w, c) for w in (8, 16) for c in (2, 3, 4))
prepare = 250 * fin + tours * (essais + reseau)
print(f"fin {fin:.0f}   juste {juste:.0f}   reseau {reseau:.0f}")
for nom, cout in (("fin", fin), ("juste", juste)):
    gain = cout - reseau
    print(nom, f": n* = {round(prepare / gain, -3):.0f}" if gain > 0 else ": jamais")
