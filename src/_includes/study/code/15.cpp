Node* f(Node* p) {
    Node* pre = nullptr;
    while (p) {
        Node* q = p->next;  // 存
        p->next = pre;      // 改
        pre = p;            // 推进两个指针
        p = q;
    }
    return pre;
}
