def echange(ordres, boite):
    """Deux processus suivent leurs ordres ; un message de `boite` nombres au plus part sans attendre."""
    fait, courrier, bouge = [0, 0], [0, 0], True       # courrier[k] : messages en attente pour k
    while bouge:
        bouge = False
        for k in (0, 1):
            if fait[k] == len(ordres[k]):
                continue
            quoi, n = ordres[k][fait[k]]
            autre = 1 - k
            pret = fait[autre] < len(ordres[autre]) and ordres[autre][fait[autre]][0] == "Recv"
            if quoi == "Send" and (n <= boite or pret):
                courrier[autre] += 1
            elif quoi == "Recv" and courrier[k] > 0:
                courrier[k] -= 1
            else:
                continue                               # rien de possible : il attend
            print(" ", k, quoi, n)
            fait[k], bouge = fait[k] + 1, True
    print("  fini" if fait == [2, 2] else f"  0 et 1 attendent : {ordres[0][fait[0]][0]}, {ordres[1][fait[1]][0]}")


for n, second in ((1000, "Send"), (1000000, "Send"), (1000000, "Recv")):
    autre = "Recv" if second == "Send" else "Send"
    print(n, "nombres ; 0 : Send, Recv ; 1 :", second + ",", autre)
    echange([[("Send", n), ("Recv", n)], [(second, n), (autre, n)]], boite=8000)
