import numpy as np

lignes = """00010101000 00010101000 00100101100 01000001010 00110101100
10000010111 10111010001 01000100110 00101011110 00110111000 00011111000"""
code = np.array([[int(c) for c in v] for v in lignes.split()])
i, j = np.mgrid[-5:6, -5:6]
grand, petit = i**2 + j**2 <= 30, i**2 + j**2 <= 16
for trous in (grand, petit, code):
    H = abs(np.fft.fft2(trous, (64, 64))) / grand.sum()
    print(f"{trous.sum():3d} {H.max():.2f} {(H < 0.02).sum():5d}")
