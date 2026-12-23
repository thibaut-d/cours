import numpy as np

hasard = np.random.default_rng([2026, 48])
effet = lambda t, tau: 15 * t / tau**2 * np.exp(-t / tau)  # °C par heure

for t in (np.arange(6.0), np.full(6, 10.0)):
    info = np.sum(effet(t, 10)**2) / 0.2**2
    y = 5 + 15 * np.exp(-t / 10) + hasard.normal(0, 0.2, (20000, 6))
    tau = np.full((20000, 1), 10.0)
    for tour in range(20):  # Gauss-Newton
        J = effet(t, tau)
        r = y - 5 - 15 * np.exp(-t / tau)
        tau = tau + np.sum(r * J, axis=1, keepdims=True) / np.sum(J**2, axis=1, keepdims=True)
    print(f"{info:4.1f}  {1 / np.sqrt(info):.3f} h   {tau.mean():.2f}  {tau.std():.3f} h")
