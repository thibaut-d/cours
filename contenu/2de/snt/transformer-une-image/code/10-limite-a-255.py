ligne = [238, 240, 90, 84, 240, 236]

claire = []
for v in ligne:
    claire.append(min(255, v + 30))

print("avant :", ligne)
print("après :", claire)
