from collections import deque

voisins = {"A": ["B", "C"], "B": ["A", "F"], "C": ["A", "D"],
           "D": ["C", "E", "F"], "E": ["D"], "F": ["B", "D"]}
dist = {"A": 0}
avant = {}
lus = 0
file = deque(["A"])
while file:
    x = file.popleft()
    for y in voisins[x]:
        lus = lus + 1
        if y not in dist:
            dist[y] = dist[x] + 1
            avant[y] = x
            file.append(y)

print(dist)
print(lus)
print("F", avant["F"], avant[avant["F"]])
