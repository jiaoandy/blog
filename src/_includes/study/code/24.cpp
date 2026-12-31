int f(Node* p) {
    if (!p) return 0;
    if (!p->l) return 1 + f(p->r);  // 左路不通，走右路
    if (!p->r) return 1 + f(p->l);
    return 1 + min(f(p->l), f(p->r));
}
