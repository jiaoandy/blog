bool f(Node* p, int k) {
    if (!p) return false;
    k -= p->x;
    if (!p->l && !p->r) return k == 0;  // 到叶子才结算
    return f(p->l, k) || f(p->r, k);
}
