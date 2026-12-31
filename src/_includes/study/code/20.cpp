vector<int> f(const vector<vector<int>>& g) {
    int n = g.size();
    vector<int> ans(n, 0);
    for (int i = 0; i < n; ++i)
        for (int j = 0; j < n; ++j)
            ans[i] += g[i][j];  // 只更新这一行的顶点
    return ans;
}
