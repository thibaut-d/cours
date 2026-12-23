from scipy import signal

# position en cm, force en N : 100 / (s² + 2 s + 100)
w = [1, 2, 10, 20, 100, 1000]  # rad/s
w, dB, phase = signal.bode(([100], [1, 2, 100]), w)
for a, g, p in zip(w, dB, phase):
    print(f"{a:6.0f} rad/s {10**(g / 20):8.4f} {g:7.1f} dB {p:7.1f}°")
