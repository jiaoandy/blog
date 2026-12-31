const fs = require("node:fs");
const path = require("node:path");
const program = require("./study-io");
const root = path.resolve(__dirname, "../../src/_includes/study");
const topics = ["pointers","binary","scan","stack","links","depth","walk","bst","graph","mst"];
const read = file => fs.readFileSync(path.join(root,file),"utf8").replace(/\r\n/g,"\n").trim();

module.exports = function buildStudy(selected = topics) {
  const groups = selected.map(key => {
    const group = JSON.parse(read(key+".json"));
    const index = topics.indexOf(key);
    group.day = index < 5 ? 1 : 2;
    group.order = String(index+1).padStart(2,"0");
    group.next = topics[index+1];
    group.postSlug = "ds-"+key;
    for (const q of group.items) {
      Object.assign(q, program(q.no,read("code/"+q.num+".cpp")), {
        slug: "ds-"+q.num, topic:key, group:group.title, day:group.day, postSlug:group.postSlug,
        keywords: [group.title,q.method,"数据结构","第"+q.no+"题",q.num].join(" ")
      });
    }
    return group;
  });
  const items = groups.flatMap(g=>g.items);
  if (selected === topics && (items.length !== 44 || items.map(q=>q.no).sort((a,b)=>a-b).some((n,i)=>n !== i+1))) {
    throw Error("Expected exactly one problem for each of numbers 01–44");
  }
  const days = {1:0, 2:0};
  for (const q of items) days[q.day]++;
  items.forEach((q,i)=>{
    q.prev = items[i-1]?.slug;
    q.next = items[i+1]?.slug;
  });
  return {groups, days, items, byTopic:Object.fromEntries(groups.map(g=>[g.topic,g])),
    problems:[...items,...require("../../src/_data/lab/problems.json")]};
};
