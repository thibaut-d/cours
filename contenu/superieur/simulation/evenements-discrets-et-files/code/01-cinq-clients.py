from heapq import heappush, heappop

arrive = [1, 2, 4, 5, 9]  # min
duree = [2, 3, 1, 2, 1]  # min
h = []
for i, t in enumerate(arrive):
    heappush(h, (t, +1, i))
file, libre, total = [], True, 0
while h:
    t, s, i = heappop(h)
    if s == +1:
        file.append(i)
    else:
        libre = True
    if libre and file:
        k = file.pop(0)
        libre = False
        total = total + t - arrive[k]
        heappush(h, (t + duree[k], -1, k))
    print(f"{t:2d} min  {s:+d}  #{i + 1}  {len(file)}")
print(f"{total} / 5 = {total / 5:.1f} min")
