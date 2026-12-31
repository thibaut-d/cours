from math import ceil

# Durees en ms, mesurees sur notre poste : plaque 4000 x 4000, float64.
aller, retour = 19.9, 20.0       # memoire ordinaire
carte, processeur = 0.87, 17.6    # un pas, les donnees etant deja sur place

print("   K  ms/pas  gain")
for K in (1, 10, 100, 1000):
    par_pas = (aller + retour) / K + carte
    print(f"{K:4d}  {par_pas:6.2f}  {processeur / par_pas:4.1f}")

seuil = (aller + retour) / (processeur - carte)
print("la carte gagne a partir de K =", ceil(seuil))
