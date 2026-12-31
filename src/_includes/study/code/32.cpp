void dfs(Node* p, Node*& pre, int& ans) {
    if (!p) return;
    dfs(p->l, pre, ans);
    if (pre) ans = min(ans, p->x - pre->x);
    pre = p;  // 让下一次访问能看到当前结点
    dfs(p->r, pre, ans);
}

int f(Node* p) {
    Node* pre = nullptr;
    int ans = INT_MAX;
    dfs(p, pre, ans);
    return ans;
}
