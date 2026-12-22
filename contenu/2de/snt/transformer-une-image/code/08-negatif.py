ligne = [238, 240, 90, 84, 240, 236]

negatif = []
for v in ligne:
    negatif.append(255 - v)

print("avant :", ligne)
print("après :", negatif)
