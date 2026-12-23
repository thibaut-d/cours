def update(before, if_fault, if_healthy):
    fault = before * if_fault
    healthy = (1 - before) * if_healthy
    return fault / (fault + healthy)


alarm = (0.90, 0.05)
silence = (0.10, 0.95)

for before in [0.50, 0.10, 0.02, 0.001]:
    after = update(before, *alarm)
    print(f"{before:7.1%} -> {after:6.1%}")

once = update(0.02, *alarm)
print(f"2 alarms: {update(once, *alarm):.1%}")
print(f"silence: {update(0.02, *silence):.2%}")
