int height(Node* p, int& best) {
    if (!p) return 0;
    int l = height(p->l, best);
    int r = height(p->r, best);
    best = max(best, l + r);  // 在这里把两支接起来
    return 1 + max(l, r);     // 向上延伸只能选一支
}

int f(Node* p) {
    int best = 0;
    height(p, best);
    return best;
}
