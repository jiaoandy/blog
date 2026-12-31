int root(vector<int>& fa, int x) {
    if (fa[x] != x) fa[x] = root(fa, fa[x]);  // 压缩路径
    return fa[x];
}

int f(const vector<vector<int>>& g) {
    int n = g.size(), ans = n;
    vector<int> fa(n), size(n, 1);
    for (int i = 0; i < n; ++i) fa[i] = i;
    for (int i = 0; i < n; ++i)
        for (int j = i + 1; j < n; ++j) {
            if (!g[i][j]) continue;
            int a = root(fa, i), b = root(fa, j);
            if (a == b) continue;  // 原来就在同一个省
            if (size[a] < size[b]) swap(a, b);
            fa[b] = a;
            size[a] += size[b];
            --ans;
        }
    return ans;
}
