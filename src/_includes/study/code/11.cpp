Node* f(Node* head, int n) {
    Node h{0, head};
    Node *p = &h, *q = &h;
    while (n--) p = p->next;
    while (p->next) {  // p 停在尾结点
        p = p->next;
        q = q->next;
    }
    Node* t = q->next;
    q->next = t->next;
    delete t;  // 本题结点由 new 创建
    return h.next;
}
