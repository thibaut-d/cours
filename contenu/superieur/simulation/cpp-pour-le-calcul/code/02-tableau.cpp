#include <cstdio>
#include <vector>

int main() {
    std::vector<double> T(21, 20.0);
    std::vector<double> N(21);
    T[0] = 5.0;

    double somme = 0.0;
    for (int i = 0; i < 21; ++i) {
        somme += T[i];
    }
    std::printf("%.1f %.1f %.1f\n", T[0], T[20], N[20]);
    std::printf("%.1f\n", somme);
    std::printf("%zu %zu\n", T.size(), T.size() * sizeof(double));
}
