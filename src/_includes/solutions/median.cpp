#include <algorithm>
#include <iostream>
#include <vector>
using namespace std;

// k 从 1 开始计数，target 是全数组中的下标
int selectK(vector<int>& a, int k) {
    int l = 0, r = int(a.size()) - 1;
    const int target = k - 1;
    while (l < r) {
        int i = l - 1, j = r + 1;
        int pivot = a[l + (r - l) / 2];
        while (true) {
            do { ++i; } while (a[i] < pivot);
            do { --j; } while (a[j] > pivot);
            if (i >= j) break;
            swap(a[i], a[j]);
        }
        if (target <= j) r = j;
        else l = j + 1;
    }
    return a[l];
}

int main() {
    int n;
    if (!(cin >> n) || n < 1 || n > 9999 || n % 2 == 0) return 1;
    vector<int> a(n);
    for (int& x : a) cin >> x;
    cout << selectK(a, (n + 1) / 2) << '\n';
}
