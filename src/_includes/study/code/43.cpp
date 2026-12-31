long long f(const vector<vector<int>>& g) {
    int n = g.size() - 1;
    vector<int> d(n + 1, INF), used(n + 1, 0);
    d[1] = 0;  // 起点不需要接入边
    long long sum = 0;
    for (int i = 1; i <= n; ++i) {
        int u = 0;
        for (int v = 1; v <= n; ++v)
            if (!used[v] && (!u || d[v] < d[u])) u = v;
        if (d[u] == INF) return -1;
        used[u] = 1;
        sum += d[u];
        for (int v = 1; v <= n; ++v)
            if (!used[v]) d[v] = min(d[v], g[u][v]);  // 只看一条边
    }
    return sum;
}
