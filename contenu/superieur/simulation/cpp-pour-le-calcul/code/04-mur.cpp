#include <cstdio>
#include <utility>
#include <vector>

void pas(const std::vector<double>& T, std::vector<double>& N, double r) {
    int n = static_cast<int>(T.size());
    for (int i = 1; i < n - 1; ++i) {
        N[i] = T[i] + r * (T[i + 1] - 2 * T[i] + T[i - 1]);
    }
}

int main() {
    double alpha = 8e-7, dx = 0.01, dt = 60.0;
    double r = alpha * dt / (dx * dx);
    std::vector<double> T(21, 20.0);
    T[0] = 5.0;
    std::vector<double> N = T;
    for (int k = 1; k <= 360; ++k) {
        pas(T, N, r);
        std::swap(T, N);
        if (k == 60 || k == 120 || k == 360) {
            std::printf("%d h %.2f %.2f %.2f %.2f\n", k / 60, T[1], T[5], T[10], T[15]);
        }
    }
}
