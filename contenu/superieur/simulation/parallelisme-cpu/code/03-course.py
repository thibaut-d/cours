from itertools import combinations


def jouer(ordre):
    k = 0                       # la case commune
    vu = {"A": 0, "B": 0}       # ce que chaque thread a dans la main
    etape = {"A": 0, "B": 0}
    for t in ordre:
        if etape[t] == 0:
            vu[t] = k           # lire
        elif etape[t] == 1:
            vu[t] += 1          # ajouter
        else:
            k = vu[t]           # ecrire
        etape[t] += 1
    return k


print("AAABBB", jouer("AAABBB"))
print("ABABAB", jouer("ABABAB"))
fins = [jouer(["A" if i in a else "B" for i in range(6)])
        for a in combinations(range(6), 3)]
print(len(fins), fins.count(2), fins.count(1))
