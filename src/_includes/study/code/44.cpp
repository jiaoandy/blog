struct Edge { int u, v, w; };

int root(vector<int>& fa, int x) {
    if (fa[x] != x) fa[x] = root(fa, fa[x]);  // 压缩路径
    return fa[x];
}

long long f(const vector<vector<int>>& g) {
    int n = g.size() - 1;
    vector<Edge> edges;
    for (int i = 1; i <= n; ++i)
        for (int j = i + 1; j <= n; ++j)
            if (g[i][j] != INF) edges.push_back({i, j, g[i][j]});
    sort(edges.begin(), edges.end(), [](Edge a, Edge b) {
        return a.w < b.w;
    });
    vector<int> fa(n + 1), size(n + 1, 1);
    for (int i = 1; i <= n; ++i) fa[i] = i;
    int cnt = 0;
    long long sum = 0;
    for (auto [u, v, w] : edges) {
        int a = root(fa, u), b = root(fa, v);
        if (a == b) continue;  // 同一棵树内再连边会成环
        if (size[a] < size[b]) swap(a, b);
        fa[b] = a;
        size[a] += size[b];
        sum += w;
        if (++cnt == n - 1) break;
    }
    return cnt == n - 1 ? sum : -1;
}
