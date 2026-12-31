m = 10000                                    # nœuds par côté de la plaque
print("   p   bandes             blocs")
for q in (4, 8, 16, 32):
    p = q * q                                # q × q blocs, ou p bandes
    print(f"{p:4d}   2 voisins {2 * m:6d}   4 voisins {4 * m // q:6d}")
