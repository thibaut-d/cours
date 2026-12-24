import numpy as np

def etage(x):
    a, b = x[0::2], x[1::2]
    return (a + b) / np.sqrt(2), (a - b) / np.sqrt(2)

def retour(a, d):
    x = np.zeros(2 * a.size)
    x[0::2], x[1::2] = (a + d) / np.sqrt(2), (a - d) / np.sqrt(2)
    return x

x = np.array([5.0, 3, 6, 10])
a, details = x, []
while a.size > 1:
    a, d = etage(a)
    details.append(d)
    print("a", a.round(2), " d", d.round(2))
print(np.sum(x**2).round(2), (np.sum(a**2) + sum(np.sum(d**2) for d in details)).round(2))
for d in details[::-1]:
    a = retour(a, d)
print(a.round(2))
