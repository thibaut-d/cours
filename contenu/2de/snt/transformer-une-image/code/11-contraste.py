ligne = [238, 240, 90, 84, 240, 236]

resultat = []
for v in ligne:
    nouveau = 128 + 2 * (v - 128)
    nouveau = max(0, min(255, nouveau))
    resultat.append(nouveau)

print("avant :", ligne)
print("après :", resultat)
