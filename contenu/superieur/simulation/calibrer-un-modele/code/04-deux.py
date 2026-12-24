import numpy as np
from scipy.optimize import least_squares

t = np.arange(1, 21) / 2  # h
y = np.array([18.62, 17.96, 16.84, 16.89, 16.19, 15.49, 15.00, 14.66, 14.11, 13.69,
              13.48, 13.06, 12.59, 12.23, 11.95, 11.49, 11.23, 11.13, 10.71, 10.21])
def f(t, tau, a, q):  # part restante ; a : part rapide de C ; q = H/G
    A, B, D = (1 + q) / (a * tau), q / (a * tau), q / ((1 - a) * tau)
    m, d = (A + D) / 2, np.sqrt(((A - D) / 2) ** 2 + B * D)
    c = (m + d - 1 / (a * tau)) / (2 * d)
    return c * np.exp(-(m - d) * t) + (1 - c) * np.exp(-(m + d) * t)

essai = lambda *p: 5 + 15 * (f(t, *p) - f(t + 3, *p)) / (1 - f(3, *p))  # chauffee 3 h
rms = lambda v: np.sqrt(np.mean((v - essai(10, 0.5, 3.75)) ** 2))  # face a la realite
for p0 in ((8, 0.3, 2), (12, 0.7, 8)):
    s = least_squares(lambda p: 5 + 15 * f(t, *p) - y, p0, x_scale=(10, 1, 4), bounds=((2, 0.05, 0.2), (40, 0.95, 50)))
    print(f"C/G = {s.x[0]:.1f} h   S = {2 * s.cost:.2f}   rms = {rms(essai(*s.x)):.1f} C")
print(f"tau = 9.4 h   rms = {rms(5 + 15 * np.exp(-t / 9.4)):.1f} C")
