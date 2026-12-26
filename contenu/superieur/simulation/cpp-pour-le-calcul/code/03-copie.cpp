#include <cstdio>
#include <vector>

void par_copie(std::vector<double> T) {
    T[0] = 5.0;
}

void par_reference(std::vector<double>& T) {
    T[0] = 5.0;
}

int main() {
    std::vector<double> mur(21, 20.0);
    par_copie(mur);
    std::printf("%.1f\n", mur[0]);
    par_reference(mur);
    std::printf("%.1f\n", mur[0]);
}
