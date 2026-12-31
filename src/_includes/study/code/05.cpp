int f(Node* p) {
    if (!p) return 0;  // 空树没有层
    int l = f(p->l), r = f(p->r);
    return 1 + max(l, r);
}
