#include <iostream>
using namespace std;

struct Node {
    int data;
    Node* next;
};

void insertAfter(Node* p, int x) {
    Node* s = new Node{x, p->next};
    p->next = s;
}

void eraseAfter(Node* p) {
    Node* s = p->next;
    if (!s) return;
    p->next = s->next;
    delete s;
}

int main() {
    int n, m;
    if (!(cin >> n >> m) || n < 0 || m < 0) return 1;
    Node head{0, nullptr};
    Node* tail = &head;
    for (int i = 0; i < n; ++i) {
        int x;
        if (!(cin >> x)) return 1;
        insertAfter(tail, x);
        tail = tail->next;
    }

    for (int i = 0; i < m; ++i) {
        char op;
        int k, x;
        if (!(cin >> op >> k) || k < 1) return 1;
        Node* p = &head;
        for (int j = 1; j < k; ++j) {
            p = p->next;
            if (!p) return 1;
        }
        if (op == 'I' && cin >> x) insertAfter(p, x);
        else if (op == 'D') eraseAfter(p);
        else return 1;
    }

    if (!head.next) cout << "EMPTY";
    while (head.next) {
        cout << head.next->data;
        eraseAfter(&head);
        if (head.next) cout << ' ';
    }
    cout << '\n';
}
