Node* f(Node* a, Node* b) {
    Node h{0, nullptr};
    Node* t = &h;
    while (a && b) {
        if (a->x <= b->x) {
            t->next = a; a = a->next;
        } else {
            t->next = b; b = b->next;
        }
        t = t->next;  // 结果表尾前进
    }
    t->next = a ? a : b;
    return h.next;
}
