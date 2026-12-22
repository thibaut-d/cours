from math import sin

avant = None
for h in [0.4, 0.2, 0.1, 0.05]:
    R = h - sin(h)
    if avant:
        print(f"{h:4} : {R:.3e}   / {avant / R:.2f}")
    else:
        print(f"{h:4} : {R:.3e}")
    avant = R
