int f(const vector<int>& a) {
    int x = 0, cnt = 0;
    for (int v : a) {
        if (cnt == 0) x = v;  // 上一组已抵消
        if (v == x) ++cnt;
        else --cnt;
    }
    return x;
}
