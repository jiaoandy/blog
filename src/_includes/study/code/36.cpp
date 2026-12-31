Node* rev(Node* p) {
    Node* pre = nullptr;
    while (p) {
        Node* q = p->next;
        p->next = pre;
        pre = p; p = q;
    }
    return pre;
}

bool f(Node* head) {
    if (!head) return true;
    Node *s = head, *t = head;
    while (t->next && t->next->next) {
        s = s->next;
        t = t->next->next;
    }
    Node* right = rev(s->next);  // s 留在前半段末尾
    Node *p = head, *q = right;
    bool ok = true;
    while (q) {
        if (p->x != q->x) ok = false;
        p = p->next; q = q->next;
    }
    s->next = rev(right);  // 接回原链
    return ok;
}
