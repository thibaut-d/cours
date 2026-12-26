#include <cstdint>
#include <cstdio>

int main() {
    int a = 7 / 2;
    double b = 7 / 2;
    double c = 7.0 / 2;
    std::printf("%d %.1f %.1f\n", a, b, c);

    double alpha = 8e-7, dt = 60.0, dx = 0.01;
    double r = alpha * dt / (dx * dx);
    double faux = 1 / 2 * r;
    std::printf("%.2f %.2f\n", r, faux);

    std::int32_t noeuds = 21;
    std::printf("%d %zu %zu\n", noeuds, sizeof(std::int32_t), sizeof(double));
}
