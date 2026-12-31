Node* build(const vector<int>& a, int l, int r) {
    if (l > r) return nullptr;
    int m = l + (r - l) / 2;
    Node* p = new Node{a[m], nullptr, nullptr};
    p->l = build(a, l, m - 1);  // 两边都排除根
    p->r = build(a, m + 1, r);
    return p;
}

Node* f(const vector<int>& a) {
    return build(a, 0, (int)a.size() - 1);
}
