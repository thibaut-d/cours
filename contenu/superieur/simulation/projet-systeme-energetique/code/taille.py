sans = 573  # facture en euros par an, moyenne de 10 années simulées
factures = {2.5: 337, 5: 198, 7.5: 163, 10: 149}  # meilleur pilotage de chaque taille

for duree in (15, 10):
    for B, facture in factures.items():
        achat = (1000 + 500 * B) / duree
        net = sans - facture - achat
        seuil = ((sans - facture - 30) * duree - 1000) / B
        print(f"{duree} ans, {B:4} kWh : {facture} + {achat:3.0f} = {facture + achat:3.0f} ; net {net:4.0f} ; prix limite {seuil:3.0f} par kWh")
