int f(const vector<int>& a) {
    int low = a[0], ans = 0;
    for (int i = 1; i < (int)a.size(); ++i) {
        ans = max(ans, a[i] - low);  // 今天卖
        low = min(low, a[i]);        // 以后再卖
    }
    return ans;
}
