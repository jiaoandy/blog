void rev(vector<int>& a, int l, int r) {
    while (l < r) swap(a[l++], a[r--]);
}

void f(vector<int>& a, int k) {
    int n = a.size();
    if (!n) return;
    k %= n;
    rev(a, 0, n - 1);  // 先交换两段的位置
    rev(a, 0, k - 1);
    rev(a, k, n - 1);  // 再恢复各段内部顺序
}
