import numpy as np

def etudes(n_O, n_r, N=20_000, n_P=10):
    h = np.random.default_rng(2026)
    y = 12 * h.normal(size=(N, n_P, 1, 1)) + 4 * h.normal(size=(N, 1, n_O, 1))
    y = y + 2 * h.normal(size=(N, n_P, n_O, 1)) + 2 * h.normal(size=(N, n_P, n_O, n_r))
    m_P, m_O, m_PO, m = y.mean((2, 3)), y.mean((1, 3)), y.mean(3), y.mean((1, 2, 3))
    reste = m_PO - m_P[:, :, None] - m_O[:, None] + m[:, None, None]
    M_PO = n_r * np.sum(reste**2, (1, 2)) / ((n_P - 1) * (n_O - 1))
    M_r = y.var(axis=3, ddof=1).mean((1, 2))
    v_P = np.maximum(m_P.var(axis=1, ddof=1) - M_PO / (n_O * n_r), 0)
    v_O = np.maximum(m_O.var(axis=1, ddof=1) - M_PO / (n_P * n_r), 0)
    v_m = v_O + np.maximum((M_PO - M_r) / n_r, 0) + M_r
    return np.sqrt(v_O), 100 * np.sqrt(v_m / (v_m + v_P)), 100 * 6 * np.sqrt(v_m) / 120

for n_O, n_r in ((2, 3), (3, 3), (5, 3), (10, 3), (3, 10)):
    s_O, variation, tolerance = etudes(n_O, n_r)
    bas, haut = np.quantile(s_O, [0.025, 0.975])
    print(f"{n_O:2d} x {n_r:2d}: {bas:.1f} - {haut:.1f} µm   > 30 %: {100 * np.mean(variation > 30):.0f} %   {100 * np.mean(tolerance > 30):.0f} %")
