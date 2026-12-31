int f(const vector<int>& a) {
    long long sum = 0, left = 0;
    for (int x : a) sum += x;
    for (int i = 0; i < (int)a.size(); ++i) {
        if (left == sum - left - a[i]) return i;
        left += a[i];  // 留给下一个位置使用
    }
    return -1;
}
