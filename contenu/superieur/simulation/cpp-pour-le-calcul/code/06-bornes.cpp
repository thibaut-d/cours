#include <cstdio>
#include <stdexcept>
#include <vector>

int main() {
    std::vector<double> T(21, 20.0);
    double somme = 0.0;
    int i = 0;
    try {
        for (i = 0; i <= 21; ++i) {
            somme += T.at(i);
        }
    } catch (const std::out_of_range&) {
        std::printf("i = %d, %zu cases, somme = %.1f\n", i, T.size(), somme);
    }
}
