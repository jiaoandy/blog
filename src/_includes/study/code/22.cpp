void f(vector<int>& a) {
    int l = 0, r = (int)a.size() - 1;
    while (l < r) {
        while (l < r && a[l] % 2 == 0) ++l;
        while (l < r && a[r] % 2 != 0) --r;
        if (l < r) swap(a[l++], a[r--]);  // 两端各归位一个
    }
}
