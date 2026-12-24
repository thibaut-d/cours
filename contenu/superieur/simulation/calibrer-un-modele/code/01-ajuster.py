import numpy as np

t = np.arange(1, 21) / 2  # h
y = np.array([18.62, 17.96, 16.84, 16.89, 16.19, 15.49, 15.00, 14.66, 14.11, 13.69,
              13.48, 13.06, 12.59, 12.23, 11.95, 11.49, 11.23, 11.13, 10.71, 10.21])
tau = np.linspace(2, 40, 3801)
M = 5 + 15 * np.exp(-t[:, None] / tau)  # une colonne par tau
S = np.sum((y[:, None] - M) ** 2, axis=0)
k = S.argmin()
r = y - M[:, k]
print(f"tau = {tau[k]:.1f} h   S = {S[k]:.2f}   rms = {np.sqrt(np.mean(r**2)):.2f}")
print("r :", " ".join(f"{v:+.1f}" for v in r[::3]))
print("+/- :", np.sum(r[1:] * r[:-1] < 0), "/", len(r) - 1)

p = np.exp(-(S - S.min()) / 2 / 0.2**2)  # loi a posteriori, a priori plat
c = np.cumsum(p) / p.sum()
print("95 % :", " ".join(f"{np.interp(q, c, tau):.1f}" for q in (0.025, 0.975)), "h")
