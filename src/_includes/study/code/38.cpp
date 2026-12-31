void dfs(int u, const vector<vector<int>>& g, vector<int>& seen) {
    seen[u] = 1;  // 先标记，防止沿原边走回来
    for (int v = 0; v < (int)g.size(); ++v)
        if (g[u][v] && !seen[v]) dfs(v, g, seen);
}

int f(const vector<vector<int>>& g) {
    int n = g.size(), ans = 0;
    vector<int> seen(n, 0);
    for (int i = 0; i < n; ++i) {
        if (seen[i]) continue;
        ++ans;  // 只在新起点计数
        dfs(i, g, seen);
    }
    return ans;
}
