vector<int> f(vector<int>& a) {
    for (int x : a) {
        int i = abs(x) - 1;  // 还原原值，再映射到下标
        a[i] = -abs(a[i]);   // 重复标记仍然为负
    }
    vector<int> ans;
    for (int i = 0; i < (int)a.size(); ++i)
        if (a[i] > 0) ans.push_back(i + 1);
    return ans;
}
