int f(Node* p) {
    if (!p) return 0;
    Node* a = p->l;
    int sum = 0;
    if (a && !a->l && !a->r) sum += a->x;  // 左孩子还得是叶子
    return sum + f(p->l) + f(p->r);
}
