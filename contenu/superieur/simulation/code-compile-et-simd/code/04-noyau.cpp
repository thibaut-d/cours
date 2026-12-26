#include <cstdint>
#include <cstdio>
#include <vector>

extern "C" void pas(const double* T, double* N, std::int64_t m, std::int64_t n, double r) {
    for (std::int64_t i = 1; i < m - 1; ++i) {
        for (std::int64_t j = 1; j < n - 1; ++j) {
            std::int64_t k = i * n + j;
            N[k] = T[k] + r * (T[k - 1] + T[k + 1] + T[k - n] + T[k + n] - 4 * T[k]);
        }
    }
}

int main() {
    std::vector<double> T(5 * 6), N(5 * 6);
    T[2 * 6 + 2] = 100.0;
    pas(T.data(), N.data(), 5, 6, 0.24);
    std::printf("%.1f %.1f %.1f %.1f %.1f\n", N[14], N[13], N[15], N[8], N[20]);
}
