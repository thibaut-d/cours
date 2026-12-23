import numpy as np

t = np.arange(6)  # h après 22 h
T = np.array([20.1, 18.7, 17.3, 15.9, 15.2, 14.2])  # °C, mesures inventées
rms = lambda e: np.sqrt(np.mean(e**2))

taus = np.arange(5, 20, 0.1)
ecarts = [rms(5 + 15 * np.exp(-t / tau) - T) for tau in taus]
tau = taus[np.argmin(ecarts)]
print(f"tau = {tau:.1f} h : {min(ecarts):.2f} {5 + 15 * np.exp(-10 / tau):8.1f} °C")

for degre in range(1, 6):
    p = np.polynomial.Polynomial.fit(t, T, degre)
    print(f"{degre + 1} param. : {rms(p(t) - T):z.2f} {p(10):8.1f} °C")
