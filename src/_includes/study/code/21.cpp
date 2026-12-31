Node* f(Node* a, Node* b) {
    Node *p = a, *q = b;
    while (p != q) {
        p = p ? p->next : b;  // 到空后换到另一条链
        q = q ? q->next : a;
    }
    return p;  // 也可能同时为空
}
