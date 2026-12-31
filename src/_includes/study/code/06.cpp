int f(const vector<int>& a) {
    int ans = 0;
    for (int x : a) ans ^= x;  // 成对的数互相抵消
    return ans;
}
