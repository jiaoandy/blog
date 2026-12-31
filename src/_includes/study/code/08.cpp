int f(vector<int>& a) {
    int k = 0;
    for (int x : a) {
        if (k == 0 || a[k - 1] != x)
            a[k++] = x;  // 写入位置永远不会超过读取位置
    }
    return k;
}
