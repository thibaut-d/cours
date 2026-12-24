import numpy as np

N, nu, dt = 64, 1e-4, 0.025
k = np.fft.fftfreq(N, 1 / N)
ik = 2j * np.pi * k
ik[N // 2] = 0
E = np.exp(-nu * (2 * np.pi * k) ** 2 * dt / 2)

for masque in (abs(k) < N, abs(k) < N / 3):
    def f(U):
        u = np.fft.ifft(U).real
        return -dt * ik * np.fft.fft(u * u / 2) * masque
    U = np.fft.fft(0.1 * np.sin(2 * np.pi * np.arange(N) / N))
    n = 0
    while n < 400 and abs(U).max() < 100 * N:
        a = f(U)
        b = f(E * (U + a / 2))
        c = f(E * U + b / 2)
        d = f(E * E * U + E * c)
        U = E * E * (U + a / 6) + E * (b + c) / 3 + d / 6
        n += 1
    print(f"{n * dt:.0f} s", "explose" if n < 400 else "tient")
