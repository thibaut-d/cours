from math import factorial, sin

x = 0.1
P = 0
for k, signe in [(1, 1), (3, -1), (5, 1)]:
    P = P + signe * x**k / factorial(k)
    print(f"{k} : {P:.11f}")
print(f"sin : {sin(x):.11f}")
