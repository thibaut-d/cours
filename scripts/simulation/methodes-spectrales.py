"""Valeurs de référence de la leçon « Méthodes spectrales ».

Écrites dans src/lib/simulateurs/references/methodes-spectrales.json par :
node scripts/verifier-code.mjs --ecrire methodes-spectrales

« simulateur » : erreurs de pente pour trois formes ; « lecon » : nombres du texte ; « images » : courbes dessinées.
Le site calcule la TFD par sa définition, ce script par FFT. Sous 1e-13, l’arrondi commande : seule une borne est gardée.
"""
import json

import numpy as np

PI2 = 2 * np.pi
SOL = 1e-13  # au-dessous, une erreur ne s’écrit pas : elle dépend de la machine
dec = lambda v, d=3: round(float(v), d) + 0.0
sig = lambda v, c=2: float(f"{float(v):.{c - 1}e}")
borne = lambda v, c=2: SOL if v <= SOL else sig(v, c if v > 1e-10 else 1)


# --- Formes sur l’anneau d’un mètre : valeur et pente
def ecart(x, c=0.47):
    return (x - c + 0.5) % 1 - 0.5


def goutte(x, s=0.075, c=0.47):
    d = ecart(x, c)[..., None] - np.arange(-2, 3)
    g = np.exp(-(d**2) / (2 * s * s))
    return g.sum(-1), (-d / s**2 * g).sum(-1)


def raccord(x, w=0.49, p=4):
    d = ecart(x)
    t = np.pi * d / w
    dedans = abs(d) < w / 2
    return dedans * np.cos(t) ** p, dedans * -p * np.pi / w * np.sin(t) * np.cos(t) ** (p - 1)


def triangle(x, w=0.36):
    d = ecart(x)
    return np.maximum(0, 1 - 2 * abs(d) / w), (abs(d) < w / 2) * -2 / w * np.sign(d)


def analytique(x, b=1.25):
    q = b - np.cos(PI2 * x)
    return 1 / q, -PI2 * np.sin(PI2 * x) / q**2


# --- Dérivées
def spectrale(u):
    N = len(u)
    k = np.fft.fftfreq(N, 1 / N)
    k[N // 2] = 0
    return np.fft.ifft(1j * PI2 * k * np.fft.fft(u)).real


ordre2 = lambda u: (np.roll(u, -1) - np.roll(u, 1)) * len(u) / 2
ordre4 = lambda u: (8 * (np.roll(u, -1) - np.roll(u, 1)) - (np.roll(u, -2) - np.roll(u, 2))) * len(u) / 12


PLUS_RAIDE = {}


def erreur(d, forme, N):
    """Plus grande erreur de pente aux points, en part de la plus grande pente."""
    if forme not in PLUS_RAIDE:
        PLUS_RAIDE[forme] = abs(forme(np.arange(20000) / 20000)[1]).max()
    u, p = forme(np.arange(N) / N)
    return abs(d(u) - p).max() / PLUS_RAIDE[forme]


# --- Travail : opérations sur des nombres réels, pour une pente en N points
def travail(tol, forme=goutte):
    """FFT réelle, à l’aller et au retour : 2,5 N log2 N chacune, puis N pour les facteurs."""
    out = {}
    for nom, d, cout in (("ordre2", ordre2, 2), ("ordre4", ordre4, 5)):
        # erreur presque en 1/N^p : dichotomie sur les nombres pairs de points
        bas, haut = 4, 50000
        while haut - bas > 1:
            m = (bas + haut) // 2
            bas, haut = (bas, m) if erreur(d, forme, 2 * m) <= tol else (m, haut)
        # ordre 2 : à 1e-8, l’arrondi déplace déjà le compte ; deux chiffres suffisent au dessin
        out[nom] = [2 * haut, 2 * haut * cout] if nom == "ordre4" else [int(sig(2 * haut)), int(sig(2 * haut * cout))]
    N = next(n for n in (8, 16, 32, 64, 128) if erreur(spectrale, forme, n) <= tol)
    out["spectrale"] = [N, round(5 * N * np.log2(N) + N)]
    return out


# --- Pas de temps le plus long de RK4, chaque effet seul
def limite(z):
    """Plus grand h tel que |G(h z)| <= 1 le long de cette direction."""
    G = lambda h: abs(1 + h * z + (h * z) ** 2 / 2 + (h * z) ** 3 / 6 + (h * z) ** 4 / 24)
    a, b = 0.0, 4 / abs(z)
    for _ in range(60):
        m = (a + b) / 2
        a, b = (m, b) if G(m) <= 1 else (a, m)
    return a


def pas(N, v=0.03, al=1e-4):
    return dict(N=N, transport=dec(limite(1j * PI2 * v * (N / 2 - 1)), 2), diffusion=dec(limite(-al * (np.pi * N) ** 2), 2),
                diffusion_df=dec(limite(-al * 4 * N * N), 2))


# --- Tchebychev
def tcheb(n, L=2.0):
    j = np.arange(n + 1)
    x = L / 2 * (1 - np.cos(np.pi * j / n))
    c = np.r_[2, np.ones(n - 1), 2] * (-1.0) ** j
    D = np.outer(c, 1 / c) / (x[:, None] - x + np.eye(n + 1))
    return x, D - np.diag(D.sum(1))


exacte = lambda x: (60 * np.sinh(2 - 10 * x) + 20 * np.sinh(10 * x)) / np.sinh(2)
pente_ex = lambda x: (-600 * np.cosh(2 - 10 * x) + 200 * np.cosh(10 * x)) / np.sinh(2)


def ailette(n, df=False):
    if df:
        x, h = np.linspace(0, 0.2, n + 1), 0.2 / n
        D2 = (np.eye(n + 1, k=1) + np.eye(n + 1, k=-1) - 2 * np.eye(n + 1)) / h**2
    else:
        x, D = tcheb(n, 0.2)
        D2 = D @ D
    A, b = D2 - 100 * np.eye(n + 1), np.zeros(n + 1)
    A[[0, n]] = np.eye(n + 1)[[0, n]]
    b[0], b[n] = 60, 20
    return abs(np.linalg.solve(A, b) - exacte(x)).max(), abs(D2 @ exacte(x) - 100 * exacte(x))[1:-1].max() / 6000


# --- Burgers : départ 0,1 sin(2πx), 0,1 m/s ; solution exacte par moyenne pondérée (Cole-Hopf)
def burgers_exact(x, t, nu, M=500):
    y = np.arange(M) / M
    G = 0.1 / PI2 * (1 - np.cos(PI2 * y)) + (x[:, None, None] - y - np.arange(-3, 4)[:, None]) ** 2 / (2 * t)
    w = np.exp(-(G - G.min((1, 2), keepdims=True)) / (2 * nu))
    return (w * 0.1 * np.sin(PI2 * y)).sum((1, 2)) / w.sum((1, 2))


def burgers(N, dt, T, nu, masque=False, produit=True, place=0.0):
    """Erreur la plus grande, en part de 0,1 m/s ; ou l’instant où |u| dépasse 10 m/s.
    place : décalage de la vague, en part d’un intervalle."""
    k = np.fft.fftfreq(N, 1 / N)
    ik = 1j * PI2 * k
    ik[N // 2] = 0
    E, garde = np.exp(-nu * (PI2 * k) ** 2 * dt / 2), (abs(k) < N / 3 if masque else np.ones(N))

    def f(U):
        u = np.fft.ifft(U).real
        if produit:
            return -dt * ik * np.fft.fft(u * u / 2) * garde
        return -dt * np.fft.fft(u * np.fft.ifft(ik * U).real) * garde

    x = np.arange(N) / N
    x = x - place / N
    U = np.fft.fft(0.1 * np.sin(PI2 * x))
    for n in range(round(T / dt)):
        a = f(U)
        b = f(E * (U + a / 2))
        c = f(E * U + b / 2)
        d = f(E * E * U + E * c)
        U = E * E * (U + a / 6) + E * (b + c) / 3 + d / 6
        if abs(U).max() > 10 * N:
            return None, (n + 1) * dt
    u = np.fft.ifft(U).real
    return abs(u - burgers_exact(x, T, nu)).max() / 0.1, u


# --- Bouffée à bords nets, transportée d’un nombre non entier de cases
def cases(N, d, a=0.2, b=0.5):
    """Moyenne exacte de la bouffée [a ; b] décalée de d, dans chaque case."""
    g = np.arange(N) / N
    s = np.zeros(N)
    for q in (-1, 0, 1, 2):
        s += np.clip(np.minimum(g + 1 / N, b + d - q) - np.maximum(g, a + d - q), 0, None)
    return s * N


def front(N, tours=0.37, co=0.5, reste=0.5):
    """Déplacement de m + reste intervalles."""
    m = round(tours * N)
    d, u0 = (m + reste) / N, cases(N, 0)
    vrai = cases(N, d)
    k = np.fft.fftfreq(N, 1 / N)
    F = np.fft.fft(u0) * np.exp(-1j * PI2 * k * d)
    F[N // 2] = 0
    s = np.fft.ifft(F).real
    if reste == 0:
        return dec(s.max(), 2), dec(s.min(), 2)

    def pas_fv(u):
        g, h = u - np.roll(u, 1), np.roll(u, -1) - u
        p = np.where(g * h > 0, np.sign(g) * np.minimum(abs(g), abs(h)), 0)
        q = u + p / 2
        return u - co * (q - np.roll(q, 1))

    w = u0
    for _ in range(round((m + reste) / co)):
        w = (w + pas_fv(pas_fv(w))) / 2
    x = (np.arange(N) + 0.5) / N
    loin = np.minimum(abs((x - d - 0.2 + 0.5) % 1 - 0.5), abs((x - d - 0.5 + 0.5) % 1 - 0.5)) > 0.1
    return dict(N=N, tours=dec(d), haut=dec(s.max(), 2), bas=dec(s.min(), 2), haut_vf=dec(w.max(), 2), bas_vf=dec(w.min(), 2),
                moyenne=dec(abs(s - vrai).mean()), moyenne_vf=dec(abs(w - vrai).mean()),
                loin=sig(abs(s - vrai)[loin].max(), 1), loin_vf=sig(abs(w - vrai)[loin].max(), 1)), (s, w, vrai)


def saut_interpole(N):
    """Dépassement de la courbe de sinusoïdes qui passe par les points d’un saut de 0 à 1."""
    u = (np.arange(N) < N // 2) * 1.0
    U, x = np.fft.fft(u) / N, np.linspace(0, 1, 32 * N + 1)
    k = np.arange(1, N // 2)
    c = U[0].real + 2 * (U[k] * np.exp(1j * PI2 * x[:, None] * k)).real.sum(1) + (U[N // 2] * np.cos(np.pi * N * x)).real
    return c.max() - 1


def dose_de_gibbs():
    """Dépassement d’une série coupée très loin, en part du saut : (1/π) ∫ sin(t)/t de 0 à π, moins 1/2."""
    t, w = np.polynomial.legendre.leggauss(20)
    t = np.pi / 2 * (t + 1)
    return (w * np.sin(t) / t).sum() / 2 - 0.5


formes = (goutte, raccord, triangle)
NS = (16, 32, 64, 128)
simulateur = [dict(forme=i, N=N, spectrale=borne(erreur(spectrale, f, N), 4), ordre2=sig(erreur(ordre2, f, N), 4)) for i, f in enumerate(formes) for N in NS]
doses = abs(np.fft.fft(goutte(np.arange(256) / 256)[0])) / 256
x16 = np.arange(16) / 16
b_temps = [[sig(burgers(N, dt, 3, 1e-3)[0], 2) for dt in (0.1, 0.05, 0.025, 0.0125)] for N in (32, 64, 128, 256)]
b_masque = [[sig(burgers(N, 0.0125, 3, 1e-3, True)[0], 2)] for N in (32, 64, 128)]
sans, avec, autre = burgers(64, 0.025, 10, 1e-4), burgers(64, 0.025, 10, 1e-4, True), burgers(64, 0.025, 10, 1e-4, False, False)
fronts = {N: front(N) for N in (64, 256)}
entier = front(64, reste=0.0)
decales = [burgers(64, 0.025, 10, 1e-4, m, place=0.5) for m in (False, True)]
places = [erreur(spectrale, lambda x: goutte(x, c=0.47 + j / 1280), 32) for j in range(40)]
seize_32 = lambda f: erreur(spectrale, f, 16) / erreur(spectrale, f, 32)
impulsion = spectrale((np.arange(32) == 16) * 1.0)
lecon = dict(
    doses=[sig(v, 2) for v in doses[:11]],
    ordre4=[sig(erreur(ordre4, goutte, N), 2) for N in (16, 32, 64)],
    largeurs=[[s, *(borne(erreur(spectrale, lambda x: goutte(x, s), N), 1) for N in (8, 16, 32))] for s in (0.06, 0.075, 0.1)],
    analytique=[sig(erreur(spectrale, analytique, N), 1) for N in (8, 16, 32, 64)],
    ressemble=dec(abs(goutte(np.arange(2000) / 2000)[0] - raccord(np.arange(2000) / 2000)[0]).max(), 3),
    travail={f"{t:.0e}": travail(t) for t in (1e-2, 1e-4, 1e-6, 1e-8)},
    pas=[pas(N) for N in (32, 64, 128, 256)],
    ailette=[[n, sig(max(ailette(n)[0], 1e-10), 1), dec(ailette(n, True)[0], 2)] for n in (4, 6, 8, 12)],
    arrondi=[bool(ailette(16)[1] < 1e-10), bool(ailette(128)[1] > 1e-10), bool(ailette(512)[1] > 1e-8), bool(ailette(512)[0] < 1e-6)],
    coin=[dec((tcheb(n)[1] @ tcheb(n)[1])[0, 0], 1) for n in (4, 8, 16)],
    valeur_propre=[dec(abs(np.linalg.eigvals((tcheb(n)[1] @ tcheb(n)[1])[1:-1, 1:-1])).max() / n**4, 3) for n in (8, 16, 32)],
    fft_ailette=dec(abs(spectrale(exacte(0.2 * x16)) / 0.2 - pente_ex(0.2 * x16)).max(), 0),
    pente_ailette=dec(abs(pente_ex(np.array([0.0])))[0], 0),
    produit=[dec(v, 2) for v in np.fft.fft(np.sin(PI2 * 5 * x16) * np.sin(PI2 * 6 * x16)).real / 16],
    burgers_temps=b_temps, burgers_masque=b_masque,
    explosion=[dec(sans[1], 1), bool(4.5 < autre[1] < 8), dec(avec[0], 2)],
    explosion_decalee=[dec(e[0], 2) for e in decales],
    front_entier=list(entier),
    goutte_places=[bool(min(places) < 5e-13), sig(max(places), 1)],
    chiffres_gagnes=[dec(np.log10(seize_32(f)), 1) for f in (goutte, lambda x: goutte(x, 0.06), analytique, raccord)],
    travail_ordinaire={f"{t:.0e}": travail(t, analytique) for t in (1e-6, 1e-8)},
    derivee_seconde=[[n, sig(ailette(n)[1], 1)] for n in (4, 6, 8, 10)],
    explosion_petit_pas=[dec(burgers(64, 0.00625, 10, 1e-4)[1], 1), dec(burgers(64, 0.00625, 10, 1e-4, True)[0], 2)],
    explosion_fin=[sig(burgers(256, 0.025, 10, 1e-4)[0], 1), sig(burgers(256, 0.025, 10, 1e-4, True)[0], 1)],
    gibbs=[dec(100 * dose_de_gibbs(), 2), dec(100 * saut_interpole(256), 1)],
    front=[v[0] for v in fronts.values()],
    touches=[int((abs(impulsion) > 1e-6).sum()), 2],
)
grille = np.arange(256) / 256
images = dict(
    vague=[[dec(v, 4) for v in burgers_exact(np.arange(65) / 64, t, 1e-3)] for t in (1.5, 3.0)],
    vague_fine=[dec(v, 4) for v in burgers_exact(np.arange(129) / 128, 10, 1e-4)],
    masque=[dec(v, 4) for v in avec[1]],
    front=[[dec(v, 3) for v in q] for q in fronts[64][1]],
)
if __name__ == "__main__":
    print(json.dumps(dict(simulateur=simulateur, lecon=lecon, images=images), ensure_ascii=False, separators=(",", ":")).replace("},{", "},\n{").replace('],"', '],\n"'))
