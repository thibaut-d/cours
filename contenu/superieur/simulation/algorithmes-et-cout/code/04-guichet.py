from heapq import heappush, heappop

h = []
for t in [4.0, 0.0, 1.5, 0.5]:
    heappush(h, (t, 1))

duree = [1.0, 2.0, 0.5, 0.5]
k = 0
p = 0
while h:
    t, s = heappop(h)
    p = p + s
    print(f"{t:.1f} min {s:+d} {p}")
    if p > 0 and (s == -1 or p == 1):
        heappush(h, (t + duree[k], -1))
        k = k + 1
