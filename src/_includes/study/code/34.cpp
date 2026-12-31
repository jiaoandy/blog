void f(vector<vector<int>>& a, int r, int c, int color) {
    int old = a[r][c], m = a.size(), n = a[0].size();
    if (old == color) return;
    int d[] = {-1, 0, 1, 0, -1};  // 相邻两项凑成一个方向
    queue<pair<int,int>> q;
    a[r][c] = color;
    q.push({r, c});
    while (!q.empty()) {
        auto [x, y] = q.front();
        q.pop();
        for (int i = 0; i < 4; ++i) {
            int u = x + d[i], v = y + d[i + 1];
            if (u < 0 || u >= m || v < 0 || v >= n) continue;
            if (a[u][v] != old) continue;
            a[u][v] = color;  // 入队前标记
            q.push({u, v});
        }
    }
}
