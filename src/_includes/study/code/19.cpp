string f(const string& s) {
    string st;
    for (char c : s) {
        if (!st.empty() && st.back() == c)
            st.pop_back();  // 当前字符也不再入栈
        else st += c;
    }
    return st;
}
