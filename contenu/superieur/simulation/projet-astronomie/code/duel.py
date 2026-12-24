from forces import FORCES, angle, avancer, ordre4

print("2000 forces/an         Mercure      Terre")
for ans in (1, 10):
    juste, _ = avancer(ordre4, 1600, ans)
    for m, prix in FORCES.items():
        e = angle(avancer(m, 2000 // prix, ans)[0], juste)
        print(f"{ans:4d} an  {m.__name__:10s} {e[0]:9.4f}°  {e[2]:9.6f}°")
