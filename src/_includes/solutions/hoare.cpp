#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

void quickSort(vector<int>& a, int l, int r) {
    if (l >= r) return;
    int pivot = a[l + (r - l) / 2];
    int i = l - 1, j = r + 1;
    while (true) {
        do { ++i; } while (a[i] < pivot);
        do { --j; } while (a[j] > pivot);
        if (i >= j) break;
        swap(a[i], a[j]);
    }
    quickSort(a, l, j);
    quickSort(a, j + 1, r);
}

int main() {
    int n;
    if (!(cin >> n) || n < 1 || n > 10000) return 1;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    quickSort(a, 0, n - 1);
    for (int i = 0; i < n; ++i)
        cout << a[i] << (i + 1 == n ? '\n' : ' ');
}
