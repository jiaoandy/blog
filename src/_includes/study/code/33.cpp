bool f(Node* p) {
    if (!p) return true;
    if (p->l && p->l->x != p->x) return false;
    if (p->r && p->r->x != p->x) return false;
    return f(p->l) && f(p->r);  // 两侧所有边都要检查
}
