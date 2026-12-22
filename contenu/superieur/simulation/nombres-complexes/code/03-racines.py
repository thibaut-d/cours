import numpy as np

for coefs in ([1, 2, -3], [1, 2, 100], [1, 0, 0, -8]):
    print(coefs)
    for s in sorted(np.roots(coefs), key=lambda s: round(s.imag, 6)):
        reste = abs(np.polyval(coefs, s))
        print(f"  {s.real:6.2f} {s.imag:+6.2f}i  |s| = {abs(s):5.2f}  P(s) = {reste:.3f}")
