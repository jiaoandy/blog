int bound(const vector<int>& a, int x, bool right) {
    int l = 0, r = a.size();  // [l,r)
    while (l < r) {
        int m = l + (r - l) / 2;
        if (a[m] < x || (right && a[m] == x))
            l = m + 1;  // 查右界时也跳过等于 x 的元素
        else r = m;
    }
    return l;
}

pair<int,int> f(const vector<int>& a, int x) {
    int l = bound(a, x, false), r = bound(a, x, true);
    if (l == r) return {-1, -1};
    return {l, r - 1};
}
