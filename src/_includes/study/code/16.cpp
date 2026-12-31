Node* f(Node* p) {
    if (!p) return nullptr;
    swap(p->l, p->r);  // 交换指针，子树整体换边
    f(p->l);
    f(p->r);
    return p;
}
