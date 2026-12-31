#include <cstdio>
#include <vector>
struct Paire { int x, y; };

void pas(const double* T, double* N, double r, int m, int n,
         Paire blockIdx, Paire blockDim, Paire threadIdx) {
    int i = blockIdx.y * blockDim.y + threadIdx.y;
    int j = blockIdx.x * blockDim.x + threadIdx.x;
    if (i == 0 || i >= m - 1 || j == 0 || j >= n - 1) return;
    int k = i * n + j;
    N[k] = T[k] + r * (T[k-1] + T[k+1] + T[k-n] + T[k+n] - 4 * T[k]);
}

int main() {
    const int m = 5, n = 6;
    std::vector<double> T(m * n), N(m * n);
    T[2 * n + 2] = 100.0;
    const Paire bloc{4, 2}, grille{2, 3};
    for (int b = grille.x * grille.y - 1; b >= 0; --b)
        for (int f = bloc.x * bloc.y - 1; f >= 0; --f)
            pas(T.data(), N.data(), 0.24, m, n, {b % grille.x, b / grille.x}, bloc, {f % bloc.x, f / bloc.x});
    std::printf("%d\n", grille.x * grille.y * bloc.x * bloc.y);
    for (int i = 0; i < m; ++i)
        for (int j = 0; j < n; ++j) std::printf("%4.0f%s", N[i * n + j], j == n - 1 ? "\n" : "");
}
