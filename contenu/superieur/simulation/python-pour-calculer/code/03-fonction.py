from math import sin, radians

def portee(v, angle):
    return v**2 * sin(2 * radians(angle)) / 9.81

print(f"{portee(25, 40):.2f} m")
print(f"{portee(25, 45):.2f} m")
print(f"{portee(50, 40):.2f} m")
