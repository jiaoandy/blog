int f(Node* p, int k) {
    stack<Node*> s;
    while (p || !s.empty()) {
        while (p) {
            s.push(p);
            p = p->l;
        }
        p = s.top();
        s.pop();
        if (--k == 0) return p->x;  // 出栈才算访问
        p = p->r;
    }
    return -1;  // 合法的 k 不会走到这里
}
