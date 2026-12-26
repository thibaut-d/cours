visite, reparation, panne = 150, 300, 1500   # euros, inventés
maisons, usees, pannes_usure, franches = 2000, 240, 199, 80
# visites utiles, pannes évitées, visites inutiles
regles = {"-": (0, 0, 0), "7 h": (79, 63, 339), "P": (194, 156, 44), "P, v": (193, 157, 25)}
for nom, (utiles, evitees, inutiles) in regles.items():
    total = (utiles + inutiles) * visite
    total += panne * (franches + pannes_usure - evitees)
    # une usure sans panne cet hiver se répare de toute façon au printemps
    total += reparation * (evitees + usees - pannes_usure)
    print(f"{nom:4s} : {total / maisons:.0f} € | {100 * evitees / pannes_usure:.0f} %")
