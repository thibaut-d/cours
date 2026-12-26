# Plus courte tournée pour 1, 2, ..., 20 villes, en km (sortie de 02-table.py)
km = [0, 28, 62, 78, 106, 129, 156, 162, 166, 172,
      201, 215, 231, 258, 265, 273, 285, 298, 318, 363]
front = list(enumerate(km, start=1))

for prix in (5, 10, 17, 18, 21, 44, 46):          # une ville de plus vaut « prix » km
    v, l = max(front, key=lambda p: prix * p[0] - p[1])
    print(f"prix {prix:2d} km par ville : {v:2d} villes, {l} km")

choisis = {max(front, key=lambda p: k / 100 * p[0] - p[1]) for k in range(1, 10001)}
print("plans obtenus :", sorted(choisis))
print("jamais obtenus :", len(front) - len(choisis), "plans sur", len(front))

for limite in (100, 200, 300):                    # l'autre façon : fixer une limite
    v, l = max(p for p in front if p[1] <= limite)
    print(f"au plus {limite} km : {v} villes, {l} km")
