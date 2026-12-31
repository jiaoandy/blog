long long f(const vector<string>& a) {
    stack<long long> st;
    for (const string& s : a) {
        if (s.size() > 1 || isdigit(s[0])) {
            st.push(stoll(s));  // 包括负数
            continue;
        }
        long long y = st.top(); st.pop();  // 右
        long long x = st.top(); st.pop();  // 左
        if (s == "+") st.push(x + y);
        if (s == "-") st.push(x - y);
        if (s == "*") st.push(x * y);
        if (s == "/") st.push(x / y);
    }
    return st.top();
}
