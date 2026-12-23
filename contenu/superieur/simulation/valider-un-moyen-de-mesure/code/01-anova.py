import numpy as np

hasard, n_P, n_O, n_r = np.random.default_rng(2026), 10, 3, 3
pieces = 12 * hasard.normal(size=(n_P, 1, 1))
operateurs = 1.5 * hasard.normal(size=(1, n_O, 1))
couples = 1.0 * hasard.normal(size=(n_P, n_O, 1))
y = np.round(15 + pieces + operateurs + couples + 2 * hasard.normal(size=(n_P, n_O, n_r)))

m_P, m_O, m_PO = y.mean((1, 2)), y.mean((0, 2)), y.mean(2)
M_P = n_O * n_r * m_P.var(ddof=1)
M_O = n_P * n_r * m_O.var(ddof=1)
reste = m_PO - m_P[:, None] - m_O + y.mean()
M_PO = n_r * np.sum(reste**2) / ((n_P - 1) * (n_O - 1))
M_r = y.var(axis=2, ddof=1).mean()
parts = {"P": (M_P - M_PO) / (n_O * n_r), "O": (M_O - M_PO) / (n_P * n_r), "PO": (M_PO - M_r) / n_r, "r": M_r}
print(f"M_P {M_P:.1f}  M_O {M_O:.2f}  M_PO {M_PO:.2f}  M_r {M_r:.2f}  µm²")
total = sum(max(v, 0) for v in parts.values())
for nom, v in (*parts.items(), ("m", total - parts["P"])):
    print(f"{nom:2s} {v:7.2f} µm²  {100 * v / total:5.1f} %  {np.sqrt(max(v, 0)):5.2f} µm  {100 * np.sqrt(max(v, 0) / total):5.1f} %")
