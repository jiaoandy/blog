// Shared C++17 drivers. A student only needs to fill in f, but the editor
// always contains a standalone program, also usable outside this site.
const headers = [
  "iostream", "vector", "algorithm", "string", "sstream", "queue",
  "stack", "climits", "cctype", "cstdlib", "utility"
].map(name => "#include <"+name+">").join("\n") + "\nusing namespace std;\n";
const chain = 'struct Node { int x; Node* next; };';
const tree = 'struct Node { int x; Node *l, *r; };';
const inf = 'const int INF = 1000000000;  // 邻接矩阵中的无边标记';
const print = `void show(const vector<int>& a) {
    if (a.empty()) cout << "EMPTY";
    for (int x : a) cout << x << ' ';
    cout << endl;
}`;
const lists = `Node* readList(int n, Node* end = nullptr) {
    Node h{0, nullptr};
    Node* t = &h;
    while (n--) {
        int x; cin >> x;
        t->next = new Node{x, nullptr};
        t = t->next;
    }
    t->next = end;
    return h.next;
}

void show(Node* p) {
    if (!p) cout << "EMPTY";
    for (; p; p = p->next) cout << p->x << ' ';
    cout << endl;
}`;
const trees = `Node* readTree() {
    string line, s;
    getline(cin, line);
    istringstream in(line);
    if (!(in >> s) || s == "#") return nullptr;
    Node* root = new Node{stoi(s), nullptr, nullptr};
    queue<Node*> q;
    q.push(root);
    while (!q.empty()) {
        Node* p = q.front(); q.pop();
        for (Node** child : {&p->l, &p->r}) {
            if (!(in >> s)) return root;
            if (s == "#") continue;
            *child = new Node{stoi(s), nullptr, nullptr};
            q.push(*child);
        }
    }
    return root;
}`;
const writeTree = `void show(Node* root) {
    queue<Node*> q;
    vector<string> out;
    q.push(root);
    while (!q.empty()) {
        Node* p = q.front(); q.pop();
        if (!p) { out.push_back("#"); continue; }
        out.push_back(to_string(p->x));
        q.push(p->l); q.push(p->r);
    }
    while (out.size() > 1 && out.back() == "#") out.pop_back();
    for (auto& s : out) cout << s << ' ';
    cout << endl;
}`;
const blank = "空结果输出 EMPTY。";
const arrayIn = "第一行是长度 n，随后给出 n 个整数。";
const treeIn = "第一行按层序写结点值，# 表示空。只给非空结点依次填写左右孩子，末尾的 # 可省略。空树写 #。";
const yes = "输出 true 或 false。";
const output = {
  1:yes, 2:yes, 3:"输出合并后的链表。"+blank, 4:yes, 5:"输出最大深度。空树为 0。",
  6:"输出只出现一次的数。",7:"输出任一合格树的层序序列。空位用 #，省略末尾空位。空树输出 #。",
  8:"先输出长度 k，再输出去重后的前 k 项。若 k 为 0，只输出 0。",
  9:yes,10:yes,11:"输出删除后的链表。"+blank,12:"输出下标或 −1。",13:"输出左右下标，未找到输出 -1 -1。",
  14:"成功时依次输出数据值和返回值 1，以空格分隔。失败时只输出 0。",
  15:"输出反转后的链表。"+blank,16:"按相同规则输出翻转后的层序序列，去掉末尾的空位。空树输出 #。",
  17:"输出所有左叶子的值之和。",18:"输出轮转结果。"+blank,19:"输出剩余字符串。"+blank,
  20:"按顶点 0 到 n−1 的顺序输出各自的度。",21:"输出公共起点的值，没有交点输出 null。",
  22:"输出任一合法排列，元素及出现次数不能改变。"+blank,23:"输出所有众数，每个只输出一次，顺序不限。",
  24:"输出最小深度。空树为 0。",25:yes,26:"输出所有缺失的数，顺序不限。"+blank,27:yes,
  28:"输出表达式的整数结果。",29:"输出第 k 小的值。",30:"每条路径写成 1->2->5 的形式，各路径用换行分隔，顺序不限。空树输出 EMPTY。",
  31:"输出最左中心下标或 −1。",32:"输出最小差值。",33:yes,
  34:"按原行列顺序输出修改后的矩阵。",35:"输出最大面积。",36:yes,37:"输出直径的边数。空树为 0。",
  38:"输出省份个数。",39:"输出省份个数。",40:"输出多数元素。",41:"输出最大利润。",
  42:"每层一行，先输出该层结点数，再输出从左到右的结点值。空树输出 EMPTY。",
  43:"输出总权值，不连通时输出 −1。",44:"输出总权值，不连通时输出 −1。"
};

function driver(id) {
  let input=arrayIn, constraints="0 ≤ n ≤ 3000，元素绝对值不超过 10⁹。";
  let type="", helper="", body="", judge="exact";
  const arr = `vector<int> a(n);
    for (int& x : a) cin >> x;`;
  if (id===1) {
    input="一个 32 位有符号整数 x。"; constraints="−2³¹ ≤ x < 2³¹。";
    body="int x; cin >> x;\n    cout << f(x);";
  } else if ([2,4,19,28].includes(id)) {
    input="一行字符串，可为空。"; constraints=({2:"至多 5000 个可打印 ASCII 字符。",4:"至多 5000 个括号。",19:"至多 5000 个小写英文字母。"})[id];
    body="string s; getline(cin, s);\n    "+(id===19?'string ans = f(s);\n    cout << (ans.empty() ? "EMPTY" : ans);':"cout << f(s);");
    if(id===28){
      input="一行合法的后缀表达式，各项以空格分隔。";
      constraints="1 至 1000 项，数字与运算结果均在 32 位有符号整数范围内，除数非零。";
      body="vector<string> a; string s;\n    while (cin >> s) a.push_back(s);\n    cout << f(a);";
    }
  } else if ([3,11,14,15,21,25,36].includes(id)) {
    type=chain; helper=lists;
    input="先给出链表长度 n，随后是 n 个结点值。";
    constraints="每条链最多 2000 个结点，结点值的绝对值不超过 10⁹。";
    body="int n; cin >> n;\n    Node* a = readList(n);\n    "+(id===15?"show(f(a));":"cout << f(a);");
    if(id===3){
      input="第一行是长度 n 和 m，随后依次输入两条非递减链表的值。长度为 0 的链表不输入值。";
      body="int n, m; cin >> n >> m;\n    Node* a = readList(n);\n    Node* b = readList(m);\n    show(f(a,b));";
    }
    if([11,14].includes(id)){
      const name=id===11?"n":"k";
      input="第一行是链表长度 L 和倒数位置 "+name+"，随后是 L 个数据结点值。";
      constraints+=id===11?"1 ≤ n ≤ L。":"1 ≤ k ≤ 10⁹，头结点由程序补上。";
      body="int len, k; cin >> len >> k;\n    Node* a = readList(len);\n    "+(id===11?"show(f(a,k));":"Node h{0, a};\n    int ok = f(&h,k);\n    cout << ok;");
    }
    if(id===21){
      input="先给出 A 独有、B 独有、公共尾链三段的长度 n、m、k，再按此顺序输入三段的值。长度为 0 时省略该段。";
      body=`int n, m, k; cin >> n >> m >> k;
    Node* a = readList(n);
    Node* b = readList(m);
    Node* c = readList(k);
    for (Node** head : {&a, &b}) {
        while (*head) head = &(*head)->next;
        *head = c;  // 两条链共用同一批结点
    }
    Node* p = f(a,b);
    if (p) cout << p->x;
    else cout << "null";`;
    }
    if(id===25){
      input="第一行是长度 n 和尾结点指向的下标 pos，随后输入 n 个值。pos 从 0 起，−1 代表尾指针为空。";
      constraints+="−1 ≤ pos < n。";
      body=`int n, pos; cin >> n >> pos;
    Node* a = readList(n);
    if (pos >= 0) {
        Node *tail = a, *p = a;
        while (tail->next) tail = tail->next;
        while (pos--) p = p->next;
        tail->next = p;
    }
    cout << f(a);`;
    }
  } else if ([5,9,10,16,17,23,24,29,30,32,33,37,42].includes(id)) {
    type=tree;helper=trees;input=treeIn;
    constraints="至多 500 个结点，结点值的绝对值不超过 10⁴。";
    body="Node* root = readTree();\n    ";
    if(id===10 || id===29) {
      input+=id===10?"第二行是目标和。":"第二行是正整数 k。";
      constraints+=id===10?"目标和的绝对值不超过 10⁸。":"树是严格二叉搜索树，k 不超过结点数。";
      body+="int k; cin >> k;\n    cout << f(root,k);";
    } else if(id===16) {helper+="\n\n"+writeTree;body+="show(f(root));";}
    else if(id===23) {
      constraints+="非空搜索树，允许重复，中序非递减。"; helper+="\n\n"+print;
      body+="show(f(root));";judge="unordered";
    } else if(id===30){
      constraints="至多 100 个结点，结点值的绝对值不超过 1000。";
      body+='auto paths = f(root);\n    if (paths.empty()) cout << "EMPTY";\n    for (auto& s : paths) cout << s << endl;'; judge="unordered";
    } else if(id===42) {
      body+=`auto levels = f(root);
    if (levels.empty()) cout << "EMPTY";
    for (auto& row : levels) {
        cout << row.size();
        for (int x : row) cout << ' ' << x;
        cout << endl;
    }`;
    } else {
      if(id===32) constraints+="至少两个结点，严格二叉搜索树。";
      if(id===33) constraints+="至少一个结点。";
      body+="cout << f(root);";
    }
  } else if(id===27){
    input="第一行给出课程数 n 和关系数 m。随后每行 a b，表示学 a 之前必须先学 b。";
    constraints="1 ≤ n ≤ 1000，0 ≤ m ≤ 5000，课程编号 0 至 n−1。";
    body=`int n, m; cin >> n >> m;
    vector<pair<int,int>> need(m);
    for (auto& e : need) cin >> e.first >> e.second;
    cout << f(n,need);`;
  } else if (id===34) {
    input="第一行是行数 m 和列数 n，随后 m 行是矩阵。最后一行是起点行号、列号和新颜色。行列均从 0 起。";
    constraints="1 ≤ m,n ≤ 50，颜色为 0 至 1000 的整数，起点合法。";
    helper=print;
    body=`int m, n, r, c, color; cin >> m >> n;
    vector<vector<int>> a(m, vector<int>(n));
    for (auto& row : a) for (int& x : row) cin >> x;
    cin >> r >> c >> color;
    f(a,r,c,color);
    for (auto& row : a) show(row);`;
  } else if([20,38,39,43,44].includes(id)){
    input="第一行是顶点数 n，随后 n 行是对称的 n × n 邻接矩阵，元素用空格分隔。";
    if(id>=43){
      type=inf;
      constraints="1 ≤ n ≤ 100，顶点编号 1 到 n。对角线为 0，非对角线用 x 表示无边，边权绝对值不超过 10⁶，允许零权和负权。";
      body=`int n; cin >> n;
    vector<vector<int>> g(n+1, vector<int>(n+1, INF));
    for (int i=1; i<=n; ++i)
        for (int j=1; j<=n; ++j) {
            string s; cin >> s;
            if (s != "x") g[i][j] = stoi(s);
        }
    cout << f(g);`;
    } else {
      input+="矩阵中 1 表示直接相连，0 表示没有直接连接。";
      constraints="1 ≤ n ≤ 200，元素为 0 或 1，对角线全为 "+(id===20?"0。":"1。");
      if(id===20) helper=print;
      body=`int n; cin >> n;
    vector<vector<int>> g(n, vector<int>(n));
    for (auto& row : g) for (int& x : row) cin >> x;
    `+(id===20?"show(f(g));":"cout << f(g);");
    }
  } else {
    const two=[12,13,18].includes(id);
    if(two) input="第一行是 n 和"+(id===18?"非负轮转次数 k":"目标 x")+"，随后给出 n 个整数。";
    if(id===18) constraints+="k ≤ 10⁹。";
    if([12,13].includes(id)) constraints+="目标值的绝对值不超过 10⁹。";
    if([6,26,40,41].includes(id)) constraints+="数组非空。";
    if(id===6) constraints+="元素在 [−n,n] 内。";
    if(id===35||id===41) constraints+="元素均非负。";
    if(id===35) constraints+="至少两条线。";
    body=(two?"int n, k; cin >> n >> k;":"int n; cin >> n;")+"\n    "+arr+"\n    ";
    if(id===7){
      type=tree;helper=writeTree;constraints="0 ≤ n ≤ 500，严格升序，元素绝对值不超过 10⁴。";
      body+="show(f(a));";judge="bst";
    } else if(id===8) body+="int k = f(a); cout << k << endl;\n    for (int i=0; i<k; ++i) cout << a[i] << ' ';";
    else if(id===13) body+="auto p = f(a,k);\n    cout << p.first << ' ' << p.second;";
    else if(id===18||id===22){
      helper=print;body+=(id===18?"f(a,k);":"f(a);")+"\n    show(a);";
      if(id===22)judge="parity";
    } else if(id===26){helper=print;body+="show(f(a));";judge="unordered";}
    else body+=id===12?"cout << f(a,k);":"cout << f(a);";
  }
  if(!body || !output[id]) throw Error("Missing driver "+id);
  return {input,output:output[id],constraints,type,helper,body,judge};
}

module.exports = function makeProgram(id,core) {
  const {type,helper,body,...spec}=driver(id);
  const signature = core.split("\n").find(line=>/^[^ ].* f\(.*\) \{$/.test(line));
  if(!signature) throw Error("Missing f for "+id);
  const start = headers + (type ? "\n"+type+"\n" : "") + "\n";
  const end = "\n\n// 以下是读写程序\n" + (helper ? helper+"\n\n" : "") +
    "int main() {\n    cout << boolalpha;\n    "+body+"\n    return 0;\n}\n";
  const stub = signature+"\n    // 在这里写算法\n"+(signature.startsWith("void ")?"":"    return {};\n")+"}";
  return {...spec,type,core,source:start+core+end,starter:start+stub+end};
};
