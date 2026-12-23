D, v, nu = 0.22, 25.0, 0.000015            # le ballon, dans l'air
Re = v * D / nu
print(f"Re = {Re:.0f}")
fluides = [("air  1 bar", nu, 343),       # viscosité m²/s, son m/s
           ("air 10 bar", nu / 10, 343),
           ("H₂O       ", 0.000001, 1480)]
for echelle in [4, 10, 100]:
    print(f"1/{echelle}")
    for nom, nu_m, son in fluides:
        v_m = Re * nu_m / (D / echelle)
        print(f"   {nom} : {v_m:6.1f} m/s   Mach {v_m / son:.2f}")
