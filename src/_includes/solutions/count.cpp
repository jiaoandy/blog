#include <iostream>
using namespace std;

int main() {
    long long n;
    if (!(cin >> n) || n < 0 || n > 1000000000) return 1;
    cout << n * (n - 1) / 2 << '\n';
}
