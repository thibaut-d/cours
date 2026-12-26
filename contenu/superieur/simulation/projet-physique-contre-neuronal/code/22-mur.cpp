#include <array>
#include <cmath>
#include <cstdio>
constexpr int N = 8, P = 48;  // cases, pas par jour
constexpr double g = 1.6 / (0.12 / N), he = 20, hi = 8;
using Mur = std::array<double, N + 1>;
double fonte(double T) { return std::tanh(T - 26); }
double entre(const Mur& T, int j, double te) {
  double gauche = j ? g * (T[j - 1] - T[j]) : he * (te - T[0]);
  return gauche + (j < N ? g * (T[j + 1] - T[j]) : hi * (24 - T[N]));
}
std::array<double, P> journee(const std::array<double, P>& dehors, double moyenne) {
  std::array<double, P> face;
  Mur T, U, Q, F, d, r;
  for (int j = 0; j <= N; j++) T[j] = moyenne + (24 - moyenne) * (0.05 + 0.075 * j / N) / 0.25;
  for (int i = 0; i < 3 * P; i++) {
    double te = dehors[(i + 1) % P];
    for (int j = 0; j <= N; j++) { Q[j] = entre(T, j, dehors[i % P]); F[j] = fonte(T[j]); }
    U = T;
    for (int tour = 0; tour < 2; tour++) {
      for (int j = 0; j <= N; j++) {  // une seule passe : bilan, pente, descente
        double v = 2e6 * 0.12 / N * P / 86400 * (j % N ? 1 : 0.5), f = tour ? fonte(U[j]) : F[j];
        r[j] = (Q[j] + entre(U, j, te)) / 2 - v * (U[j] - T[j] + 5 * (f - F[j]));
        d[j] = v * (1 + 5 * (1 - f * f)) + (j ? g : he) / 2 + (j < N ? g : hi) / 2;
        if (j) { double q = g / 2 / d[j - 1]; d[j] -= q * g / 2; r[j] += q * r[j - 1]; }
      }
      for (int j = N; j >= 0; j--) { r[j] = (r[j] + (j < N ? g / 2 * r[j + 1] : 0)) / d[j]; U[j] += r[j]; }
    }
    T = U;
    face[(i + 1) % P] = T[N];
  }
  return face;
}
#ifndef CHRONO
int main() {
  std::array<double, P> dehors;
  for (int i = 0; i < P; i++) {
    double w = 6.283185307179586 * i / P;
    dehors[i] = 28 + 10 * std::cos(w) + 2 * std::sin(2 * w);
  }
  auto face = journee(dehors, 28);
  for (int h = 6; h <= 24; h += 6) std::printf("%2d h  %.2f\n", h, face[2 * h % P]);
}
#endif
