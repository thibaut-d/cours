# La ligne 1 de l'image : six pixels (rouge, vert, bleu).
ligne = [(244, 238, 232), (246, 240, 234), (60, 150, 60),
         (54, 144, 54), (246, 240, 234), (242, 236, 230)]

vert_seul = []
for (r, v, b) in ligne:
    vert_seul.append((0, v, 0))

print("avant :", ligne[2])
print("après :", vert_seul[2])
