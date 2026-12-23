def resoudre(A, b):
    (a11, a12), (a21, a22) = A
    m = a21 / a11
    u22 = a22 - m * a12
    c2 = b[1] - m * b[0]
    x2 = c2 / u22
    x1 = (b[0] - a12 * x2) / a11
    return x1, x2

print(resoudre([[1e-20, 1], [1, 1]], [1, 2]))
print(resoudre([[1, 1], [1e-20, 1]], [2, 1]))
