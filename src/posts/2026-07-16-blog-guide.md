---
title: "博客使用指南"
draft: false
date: 2026-07-16
category: 技术
type: 教程
tags: ["11ty", "建站", "markdown"]
description: "本站的完整使用文档——从写文章、改配置到自定义模块和部署，一篇文章讲清楚。"
---

本博客基于静态站点生成器 [Eleventy (11ty)](https://www.11ty.dev/) 构建，托管在 GitHub Pages。零后端、零数据库，所有内容都是 Markdown 文件，所有配置都是 JSON。这份文档覆盖你所需的一切操作。

---

## 1. 快速开始

```bash
# 安装依赖（首次）
npm install

# 启动本地预览（保存即刷新，默认 http://localhost:8080）
npm run dev

# 构建生产版本（输出到 _site/ 目录）
npm run build
```

---

## 2. 写文章

懒人教程：使用 npm run new指令运行创建脚本，根据提示新建文章 

在 `src/posts/` 目录下创建一个 `.md` 文件即可。**不需要任何注册步骤**——文件放进去就自动发布。

**文件名建议：** `YYYY-MM-DD-slug.md`，比如 `2026-07-16-hello-world.md`。

**最小示例：**

```markdown
---
title: "我的新文章"
draft: false
date: 2026-07-16
category: 生活
type: 随笔
tags: ["读书"]
description: "一句话概括文章内容"
---

正文从这里开始...

## 二级标题

支持 **粗体**、*斜体*、`行内代码`、[链接](url)、图片等。

> 引用文字

- 列表项
- 列表项

```js
// 代码块
console.log("hello");
```
```

**Frontmatter 字段说明：**

| 字段 | 必填 | 说明 |
|------|------|------|
| `title` | 是 | 文章标题 |
| `date` | 是 | 发布日期（`YYYY-MM-DD` 格式） |
| `category` | 建议 | 分类，**只能一个**。漏写默认 `未分类`，详见第 4 节 |
| `type` | 否 | 体裁，如 `教程` / `随笔` / `笔记`，纯展示 |
| `tags` | 否 | 标签数组，支持中文，单篇建议 ≤5 个 |
| `description` | 否 | 摘要，用于首页卡片和 SEO |

---

## 3. 配置系统

所有站点设置都在 `src/_data/` 目录的 JSON 文件中。**修改 JSON 即生效，不需要改模板。**

### 3.1 站点身份 — `site.json`

```json
{
  "title": "My Blog",             // 站点名称
  "description": "...",           // 站点描述
  "url": "https://xxx.github.io", // 完整域名
  "author": { "name": "..." },    // 作者
  "postsPerPage": 5,             // 首页每页文章数
  "dateFormat": {
    "locale": "zh-CN",           // 日期语言
    "options": {                 // 格式选项
      "year": "numeric",
      "month": "long",
      "day": "numeric"
    }
  }
}
```

### 3.2 导航菜单 — `navigation.json`

```json
{
  "main": [
    { "label": "首页", "url": "/" },
    { "label": "标签", "url": "/tags/" },
    { "label": "关于", "url": "/about/" }
  ]
}
```

增删导航项只需编辑这个数组，模板自动渲染。

### 3.3 主题 — `theme.json`

```json
{
  "colors": {
    "primary": "#2563eb",         // 主色调（链接、标签、hover）
    "background": "#ffffff",       // 背景色
    "text": "#1e293b"             // 正文色
  },
  "colorsDark": {                 // 暗色模式配色，键名与 colors 一致
    "primary": "#60a5fa",
    "background": "#0f172a",
    "text": "#e2e8f0"
  },
  "fonts": {
    "body": "...",                // 正文字体
    "code": "..."                 // 代码字体
  },
  "darkMode": true,               // 是否跟随系统暗色偏好
  "maxWidth": "720px",            // 内容区宽度
  "showDateOnCards": true,        // 首页卡片是否显示日期
  "showCategoryOnCards": true,    // 首页卡片是否显示分类
  "showTagsOnCards": true         // 首页卡片是否显示标签
}
```

这个文件是**颜色和字体的唯一来源**。构建时它会被转成 CSS 变量注入到每个页面：`colors.primary` → `--color-primary`，`colors.textSecondary` → `--color-text-secondary`，`fonts.body` → `--font-body`。

`style.css` 里只用 `var(--token)`，不写任何颜色字面量。想加新色值就在 `colors` 里加一个键，CSS 里直接用对应变量，不需要改注入逻辑。

`darkMode` 为 `true` 时，`colorsDark` 会包在 `@media (prefers-color-scheme: dark)` 里，跟随系统设置自动切换。

### 3.4 社交链接 — `social.json`

```json
{
  "github": "https://github.com/username",
  "email": "you@example.com"
}
```

值为空字符串则页脚不显示对应链接。

### 3.5 配置级联机制

11ty 的核心设计是**数据级联**：全局 `_data/` → 目录级 `posts.json` → 文件级 frontmatter。例如 `posts.json` 设置：

```json
{ "layout": "layouts/post", "permalink": "/posts/{{ page.fileSlug }}/" }
```

这样 `posts/` 下所有文章自动获得相同的布局和 URL 结构，单篇文章无需重复声明。

---

## 4. 内容组织：分类 + 标签 + 体裁

文章多起来后，光靠一个扁平的 `tags` 数组会糊——因为它被同时用来表达"领域"、"体裁"、"技术点"三种不同的东西。所以拆成三个维度：

```yaml
---
title: "JavaScript 实用技巧"
draft: false
date: 2024-02-20
category: 技术          # 唯一，必填，导航主脊
type: 教程              # 内容体裁，可选
tags: ["javascript"]    # 多个，自由，横向发现
---
```

| 字段 | 数量 | 作用 | 建议 |
|------|------|------|------|
| `category` | **恰好 1 个** | 导航骨架，有页面、有层级 | 全站控制在 5-8 个 |
| `type` | 0-1 个 | 体裁标签（教程/随笔/笔记） | 纯展示，不生成页面 |
| `tags` | 任意 | 交叉发现、长尾 | 单篇 ≤5 个 |

判断标准：**如果一个词你希望它出现在导航栏里，它是 category；如果只是希望能搜到，它是 tag。**

`category` 在 `posts.json` 里有默认值 `未分类`，漏写不会导致构建失败，但报告会提醒你。

### 4.1 自动生成的页面

| URL | 内容 |
|-----|------|
| `/categories/` | 分类总览，含计数 |
| `/categories/<分类>/` | 该分类下文章，**分页** |
| `/tags/` | 标签云，含计数 |
| `/tags/<标签>/` | 该标签下文章，**分页** |

分类页和标签页都按日期**降序**（与首页一致），每页条数由 `site.json` 的 `postsPerPage` 控制，超出自动分页到 `/page/2/`。

### 4.2 标签治理

标签会自然腐化：同义词分裂、孤儿标签堆积、高频标签失去信息量。跑报告检查：

```bash
npm run tags:report
```

它会输出分类和标签的频次分布，并对四类问题给出提醒：

- **缺少分类** — 还是 `未分类` 的文章
- **低信息量标签** — 覆盖 ≥60% 文章的标签，点进去接近全站列表，该升为分类或拆细
- **孤儿标签** — 只有 1 篇的标签，该合并或删除
- **疑似同义标签** — 拼写相近（如 `js` / `JS`），该统一
- **标签过多** — 单篇超过 5 个

只提醒，不阻断构建。它不替你做决定，但让问题可见——这比任何约定都管用。

---

## 5. 静态页面

在 `src/pages/` 目录下创建 `.md` 文件即可。例如"关于"页（`about.md`）：

```markdown
---
title: 关于
permalink: /about/
---

页面内容...
```

`permalink` 决定 URL。如果省略，11ty 会用文件路径生成。

---

## 6. 自定义模块

模块是博客的**扩展系统**——添加新功能而不动核心模板。

模块通过 **slot（插槽）** 挂载：模块自己声明"我出现在哪"，布局只负责遍历插槽。**新增模块不需要修改任何布局文件。**

### 6.1 目录结构

```
src/_includes/modules/<模块 id>/
  └── index.njk           # 固定文件名
```

目录名就是模块 id，也是 `modules.json` 里的 key。

### 6.2 注册模块

在 `src/_data/modules.json` 中注册，`slot` 决定挂载位置：

```json
{
  "my-module": {
    "enabled": true,
    "slot": "post.after",
    "order": 30,
    "option1": "value1"
  }
}
```

| 字段 | 作用 |
|------|------|
| `enabled` | 开关，`false` 时完全不渲染 |
| `slot` | 挂载点，见下表 |
| `order` | 同一插槽内的排序，小的在前，缺省 50 |
| 其他字段 | 模块自己的配置，随意添加 |

可选：`styles` / `scripts` 数组，声明模块需要的资源，会自动注入 `<head>` 和 `</body>` 前，多个模块引用同一文件会自动去重。

### 6.3 可用插槽

| 插槽 | 位置 |
|------|------|
| `head` | `<head>` 内，用于 meta、preload |
| `post.before` | 文章正文前（目录、阅读时长） |
| `post.after` | 文章正文后（相关文章、评论） |
| `home.after` | 首页文章列表后 |
| `body.end` | `</body>` 前，需要 DOM 就绪的组件 |

新增插槽只需在布局里加一段三行的遍历。

### 6.4 模块模板写法

模块通过循环变量 `id` 读自己的配置，这样模块不依赖自己的注册名：

```njk
{% set mod = modules[id | default("my-module")] %}

<aside class="module module--my-module">
  {{ mod.option1 }}
</aside>
```

### 6.5 内置参考模块

- **`recent-posts`** — 挂在 `post.after`，文章底部展示最新 N 篇，配置项 `count`
- **`tag-cloud`** — 挂在 `home.after`，首页展示标签云，配置项 `maxTags`

两个都可以把 `enabled` 设为 `false` 关掉，不需要删文件或改布局。想换位置就改 `slot`，比如把 `tag-cloud` 改成 `post.after`，它就跑到文章页去了。

---

## 7. 模板系统速览

| 文件 | 角色 |
|------|------|
| `_includes/layouts/base.njk` | HTML 骨架，所有页面继承它 |
| `_includes/layouts/post.njk` | 文章页布局（日期 + 标签 + 正文） |
| `_includes/layouts/page.njk` | 静态页布局 |
| `_includes/partials/term-page.njk` | 标签页 / 分类页公共体 |
| `_includes/components/term-pagination.njk` | 标签页 / 分类页分页 |
| `_includes/components/article-card.njk` | 文章卡片（首页、标签页复用） |
| `_includes/components/tag-badge.njk` | 标签徽章 |
| `_includes/components/tag-list.njk` | 标签列表 |
| `_includes/components/pagination.njk` | 分页导航 |
| `_includes/components/header.njk` | 网站顶栏 |
| `_includes/components/footer.njk` | 网站底栏 |
| `_includes/partials/theme-vars.njk` | 把 theme.json 转成 CSS 变量 |

---

## 8. 构建配置 — `config/`

`.eleventy.js` 里只剩目录约定。所有构建能力放在 `config/` 下，**按目录自动加载**：

```
config/
├── index.js          # 加载器，扫描下面各目录并依次注册
├── plugins/          # 11ty 插件
├── filters/          # 过滤器
├── shortcodes/       # 短代码
└── collections/      # 集合
```

每个文件导出一个函数，接收 `eleventyConfig`：

```js
// config/filters/my-filter.js
module.exports = function (eleventyConfig) {
  eleventyConfig.addFilter("shout", (str) => String(str).toUpperCase());
};
```

放进目录就生效，不需要在任何地方登记。加载顺序是 `plugins → filters → shortcodes → collections`，所以集合可以用到前面注册的过滤器。

导出的不是函数时构建会直接报错并指出文件名，避免静默失效。

现有文件：

| 文件 | 内容 |
|------|------|
| `filters/dates.js` | `formatDate`、`isoDate` |
| `filters/text.js` | `first`、`slug`（支持中文）、`kebab` |
| `filters/modules.js` | `slot`、`moduleAssets`（模块系统） |
| `collections/posts.js` | `posts` 集合，按日期倒序 |
| `collections/tags.js` | `allTags`（含计数）、`tagPages`（已分页） |
| `collections/categories.js` | `allCategories`、`categoryPages` |
| `shortcodes/misc.js` | `currentYear` |
| `lib/posts.js` | 共享的文章读取与排序 |
| `lib/term-pages.js` | 按词条分组 + 分页的公共逻辑 |

`lib/` 不会被自动加载——里面是普通工具模块，导出对象而非 `(cfg) => void` 注册函数，由需要的文件直接 require。

---

## 9. 部署到 GitHub Pages

### 9.1 首次部署

1. 在 GitHub 上创建仓库（如 `blog` 或 `username.github.io`）
2. 进入仓库 **Settings → Pages → Build and deployment**
3. 将 **Source** 设为 **GitHub Actions**
4. 推送代码到 `main` 分支

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin git@github.com:<用户名>/<仓库名>.git
git push -u origin main
```

### 9.2 自动部署

推送后，GitHub Actions 自动执行：

1. checkout 代码
2. `npm ci` 安装依赖
3. `npm run build` 构建站点
4. 部署到 `https://<用户名>.github.io`

整个流程在 `.github/workflows/deploy.yml` 中定义，无需额外配置。

### 9.3 后续更新

写完文章、调好配置后，只需：

```bash
git add .
git commit -m "新文章：xxx"
git push
```

GitHub Actions 自动构建部署，几分钟后生效。

---

## 10. 项目文件清单

```
blog/
├── .eleventy.js                  # 仅目录约定，基本不用改
├── config/                       # ⭐ 构建能力，自动加载
│   ├── index.js                  #   加载器，扫描下面各目录
│   ├── collections/              #   集合
│   ├── filters/                  #   过滤器
│   ├── shortcodes/               #   短代码
│   └── plugins/                  #   11ty 插件（按需创建）
├── .github/workflows/deploy.yml  # 部署工作流
├── package.json                  # npm 脚本
├── src/
│   ├── _data/                    # ⭐ 全局配置
│   ├── _includes/
│   │   ├── layouts/              # 布局模板
│   │   ├── components/           # 可复用组件
│   │   ├── partials/             # 主题变量注入、term 页公共体
│   │   └── modules/              # 自定义模块（slot 挂载）
│   ├── posts/                    # ⭐ 写文章的地方
│   ├── pages/                    # 静态页面
│   ├── tags/                     # 标签页模板
│   ├── categories/               # 分类页模板
│   └── assets/                   # CSS / JS / 图片
├── scripts/
│   └── tags-report.js            # 标签治理报告
└── _site/                        # 构建输出（无需手动编辑）
```

---

## 11. 常见操作速查

| 操作 | 方法 |
|------|------|
| 写新文章 | 在 `src/posts/` 新建 `.md` 文件 |
| 加新分类 | 在文章里写 `category: 新名字`，页面自动生成 |
| 检查标签健康度 | `npm run tags:report` |
| 改每页条数 | 编辑 `src/_data/site.json` 的 `postsPerPage` |
| 改站点名 | 编辑 `src/_data/site.json` 的 `title` |
| 换主题色 | 编辑 `src/_data/theme.json` 的 `colors` |
| 卡片显示分类 | `theme.json` 的 `showCategoryOnCards` |
| 调暗色配色 | 编辑 `src/_data/theme.json` 的 `colorsDark` |
| 关掉暗色模式 | `theme.json` 的 `darkMode` 设为 `false` |
| 加导航链接 | 编辑 `src/_data/navigation.json` |
| 开/关模块 | 编辑 `src/_data/modules.json` 的 `enabled` |
| 挪动模块位置 | 改 `modules.json` 的 `slot` |
| 加新页面 | 在 `src/pages/` 新建 `.md` |
| 改布局 | 编辑 `src/_includes/layouts/` 下的模板 |
| 加新模块 | 在 `src/_includes/modules/` 新建目录 + modules.json 注册 |
| 加过滤器/集合 | 在 `config/filters/` 或 `config/collections/` 新建 `.js` |
| 本地预览 | `npm run dev` |
| 构建发布 | `git commit && git push` |

---

以上就是本博客的全部使用文档。从写文章到自定义模块，从调颜色到自动部署——**改 JSON 就是改网站，写 Markdown 就是发文章。**
