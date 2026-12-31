long long f(const vector<int>& a) {
    int l = 0, r = (int)a.size() - 1;
    long long ans = 0;
    while (l < r) {
        long long area = 1LL * (r - l) * min(a[l], a[r]);
        ans = max(ans, area);
        if (a[l] <= a[r]) ++l;  // 固定短边再缩窄，只会更差
        else --r;
    }
    return ans;
}
