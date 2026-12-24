import numpy as np
from lorenz import avance, jumeaux

def enkf(m, N, gamma):  # m : mesures, une colonne par essai
    g, moyennes, variances = np.random.default_rng(7), [], []
    X = g.normal(0, 1, (3, m.shape[1], N)) * [[[8]], [[9]], [[8.6]]] + [[[0]], [[0]], [[23.5]]]
    for k in range(len(m)):
        X = avance(X) if k else X
        ecarts = gamma * (X - X.mean(2, keepdims=True))  # ecarts a la moyenne, gonfles
        X = X.mean(2, keepdims=True) + ecarts
        P = (ecarts * ecarts[0]).sum(2) / (N - 1)  # covariances avec x
        K = P / (P[0] + 1)
        X = X + K[:, :, None] * (m[k][:, None] + g.normal(0, 1, X[0].shape) - X[0])
        moyennes.append(X.mean(2))
        variances.append(X.var(2, ddof=1).sum(0))
    return np.array(moyennes), np.array(variances)

if __name__ == "__main__":
    v, m = jumeaux(400, 2026)
    x, s2 = enkf(m, 10, 1.05)
    e = np.sqrt(((x - v) ** 2).sum(1)[30:].mean(0))  # une erreur par essai
    print(f"{np.median(e):.1f} ; {np.sqrt(s2[30:].mean()):.1f} ; {100 * np.mean(e > 3):.0f} %")
