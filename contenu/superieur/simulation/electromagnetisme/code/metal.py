from yee import avancer, c, depart

E, B, dt = depart(1, 0.10)
for n in range(1201):
    for nom, pas, i in [("depart  2 m", 0, 200), ("metal  10 m", 800, 1000), ("retour  6 m", 1200, 600)]:
        if n == pas:
            print(f"{nom}: E = {E[i]:z4.1f}, c B = {c * B[i - 1]:z4.1f}")
    avancer(E, B, dt)
