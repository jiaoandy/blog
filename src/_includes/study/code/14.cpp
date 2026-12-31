int f(Node* h, int k) {
    Node *p = h->next, *q = p;  // 跳过头结点
    while (k--) {
        if (!p) return 0;
        p = p->next;
    }
    while (p) {
        p = p->next;
        q = q->next;
    }
    cout << q->x << ' ';  // 输出数据，调用者再打印返回值
    return 1;
}
