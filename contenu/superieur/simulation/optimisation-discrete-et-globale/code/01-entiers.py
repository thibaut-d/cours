from scipy.optimize import LinearConstraint, milp

heures = [[4, 7], [8, 2]]            # scie, cabine : h par lit, h par armoire
limites = LinearConstraint(heures, ub=[36, 40])
gains = [900, 1500]                  # € par pièce ; x, y >= 0 par défaut

for entier in (0, 1):                # 0 : nombres à virgule ; 1 : nombres entiers
    r = milp([-g for g in gains], integrality=[entier] * 2, constraints=limites)
    x, y = r.x
    print(f"x = {x:.2f} lits, y = {y:.2f} armoires -> {-r.fun:.0f} €")

print(f"plafond prouvé : {-r.mip_dual_bound:.0f} €")
for x, y in ((4, 2), (4, 3), (5, 2), (5, 3)):
    permis = 4*x + 7*y <= 36 and 8*x + 2*y <= 40
    print(x, y, permis, 900*x + 1500*y, "€")
