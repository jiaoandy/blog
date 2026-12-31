void dfs(Node* p, string& path, vector<string>& ans) {
    if (!p) return;
    int len = path.size();  // 记住进来前的长度
    if (len) path += "->";
    path += to_string(p->x);
    if (!p->l && !p->r) ans.push_back(path);
    dfs(p->l, path, ans);
    dfs(p->r, path, ans);
    path.resize(len);       // 留给下一条路干净的前缀
}

vector<string> f(Node* p) {
    string path;
    vector<string> ans;
    dfs(p, path, ans);
    return ans;
}
