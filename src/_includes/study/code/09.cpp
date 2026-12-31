int height(Node* p) {
    if (!p) return 0;
    int l = height(p->l), r = height(p->r);
    if (l < 0 || r < 0) return -1;  // 子树已经失衡
    if (abs(l - r) > 1) return -1;
    return 1 + max(l, r);
}

bool f(Node* p) {
    return height(p) >= 0;
}
