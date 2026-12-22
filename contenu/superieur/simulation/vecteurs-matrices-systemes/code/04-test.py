import numpy as np

b = np.array([600, 0])
for A in [np.array([[60, -20], [-20, 60]]), np.array([[20, -20], [-20, 20]])]:
    print(f"det = {np.linalg.det(A):.0f}")
    try:
        print(np.linalg.solve(A, b))
    except np.linalg.LinAlgError as e:
        print(e)
