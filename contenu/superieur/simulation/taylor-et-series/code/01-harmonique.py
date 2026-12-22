n = 0
S = 0
for palier in [2, 3, 5, 10]:
    while S <= palier:
        n = n + 1
        S = S + 1 / n
    print(f"n = {n:6}   S = {S:.4f}")
