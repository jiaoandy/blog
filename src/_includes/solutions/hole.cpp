#include <iostream>
#include <vector>
using namespace std;

int partitionAt(vector<int>& a, int l, int r) {
    int pivot = a[l];
    while (l < r) {
        while (l < r && a[r] >= pivot) --r;
        a[l] = a[r];
        while (l < r && a[l] <= pivot) ++l;
        a[r] = a[l];
    }
    a[l] = pivot;
    return l;
}

void quickSort(vector<int>& a, int l, int r) {
    while (l < r) {
        int p = partitionAt(a, l, r);
        // 递归处理较短的一侧，较长的一侧留给循环
        if (p - l < r - p) {
            quickSort(a, l, p - 1);
            l = p + 1;
        } else {
            quickSort(a, p + 1, r);
            r = p - 1;
        }
    }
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
