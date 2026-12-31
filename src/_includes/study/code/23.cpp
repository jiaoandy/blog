vector<int> f(Node* p) {
    vector<int> ans;
    stack<Node*> s;
    int pre = 0, cnt = 0, best = 0;
    while (p || !s.empty()) {
        while (p) {
            s.push(p);
            p = p->l;
        }
        p = s.top();
        s.pop();
        cnt = (p->x == pre) ? cnt + 1 : 1;
        pre = p->x;
        if (cnt > best) {
            best = cnt;
            ans.clear();  // 旧纪录作废
        }
        if (cnt == best) ans.push_back(pre);  // 并列也留下
        p = p->r;
    }
    return ans;
}
