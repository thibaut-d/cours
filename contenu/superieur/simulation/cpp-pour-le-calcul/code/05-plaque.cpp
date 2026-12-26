#include <cstdio>
#include <vector>

int main() {
    const int m = 5, n = 6;
    const double r = 0.24;
    std::vector<double> T(m * n), N(m * n);
    T[2 * n + 2] = 100.0;

    for (int i = 1; i < m - 1; ++i) {
        for (int j = 1; j < n - 1; ++j) {
            int k = i * n + j;
            N[k] = T[k] + r * (T[k - 1] + T[k + 1] + T[k - n] + T[k + n] - 4 * T[k]);
        }
    }

    for (int i = 0; i < m; ++i) {
        for (int j = 0; j < n; ++j) {
            std::printf("%5.1f", N[i * n + j]);
        }
        std::printf("\n");
    }
}
