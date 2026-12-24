import numpy as np

w = np.geomspace(1e-3, 60, 6000)  # rad/h
s = 1j * w
PIECES = {1: 1 / (40 + 400 * s), 2: 0.036 * (s + 0.5373) / (s * s + 9.1773 * s + 0.77373)}

def marges(n, kp, ki, retard):
    L = (kp + ki / s) * PIECES[n] * np.exp(-s * retard)
    gain, phase = abs(L), np.degrees(np.unwrap(np.angle(L)))
    return 180 + phase[gain >= 1][-1], 1 / gain[phase <= -180][0]

if __name__ == "__main__":
    for n, kp, ki, retard in ((1, 800, 400, 0.25), (1, 800, 400, 0.5), (1, 800, 400, 1),
                              (2, 400, 100, 0.25), (1, 130, 60, 0.25), (2, 130, 60, 0.25)):
        phase, gain = marges(n, kp, ki, retard)
        print(f"{n} {kp:4d} {ki:4d} {retard * 60:3.0f} min : {phase:4.0f}°  × {gain:4.1f}")
