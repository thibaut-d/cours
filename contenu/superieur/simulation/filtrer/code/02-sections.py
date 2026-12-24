import numpy as np
from scipy import signal

fs = 1000  # Hz
x = np.ones(2000)  # 1 N
for ordre, fc in [(5, 17), (12, 5)]:
    b, a = signal.butter(ordre, fc, fs=fs)
    sos = signal.butter(ordre, fc, output="sos", fs=fs)
    for y in (signal.lfilter(b, a, x), signal.sosfilt(sos, x)):
        grand = abs(y).max()
        print(ordre, fc, "Hz:", "> 1e6 N" if grand > 1e6 else f"{grand:.2f} N, {y[-1]:.3f} N")
