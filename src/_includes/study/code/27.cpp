bool f(int n, const vector<pair<int,int>>& need) {
    vector<vector<int>> g(n);
    vector<int> in(n, 0);
    for (auto [a, b] : need) {
        g[b].push_back(a);  // 先学 b，再学 a
        ++in[a];
    }
    queue<int> q;
    for (int i = 0; i < n; ++i)
        if (!in[i]) q.push(i);
    int done = 0;
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        ++done;
        for (int v : g[u])
            if (--in[v] == 0) q.push(v);
    }
    return done == n;
}
