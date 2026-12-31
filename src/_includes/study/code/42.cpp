vector<vector<int>> f(Node* p) {
    vector<vector<int>> ans;
    queue<Node*> q;
    if (p) q.push(p);
    while (!q.empty()) {
        int k = q.size();  // 固定本层人数
        vector<int> row;
        while (k--) {
            Node* t = q.front();
            q.pop();
            row.push_back(t->x);
            if (t->l) q.push(t->l);
            if (t->r) q.push(t->r);
        }
        ans.push_back(row);
    }
    return ans;
}
