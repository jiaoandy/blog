bool f(const string& s) {
    string st;
    for (char c : s) {
        if (c == '(') st += ')';
        else if (c == '[') st += ']';
        else if (c == '{') st += '}';
        else {
            if (st.empty() || st.back() != c) return false;
            st.pop_back();  // 刚好配成一对
        }
    }
    return st.empty();
}
