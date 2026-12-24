import numpy as np

n, u = 1024, np.arange(1024)
vrai = np.where(u >= 437, 6 * np.exp(-(u - 437) / 8), 0)
y = vrai + np.random.default_rng(2026).normal(0, 0.5, n)
q, a, details = np.sqrt(2), y, []
for _ in range(6):
    a, d = (a[0::2] + a[1::2]) / q, (a[0::2] - a[1::2]) / q
    details.append(d)
sigma = np.median(abs(details[0])) / 0.6745
theta = sigma * np.sqrt(2 * np.log(n))
dur = lambda d: np.where(abs(d) > theta, d, 0)
doux = lambda d: np.sign(d) * np.maximum(abs(d) - theta, 0)
print(f"{sigma:.2f} {theta:.2f} {sum((abs(d) > theta).sum() for d in details)}")
for regle in (lambda d: d, dur, doux):
    z = a
    for d in details[::-1]:
        d = regle(d)
        z = np.c_[z + d, z - d].ravel() / q
    print(f"{np.sqrt(np.mean((z - vrai) ** 2)):.2f}  {z[437:440].max():.1f}")
