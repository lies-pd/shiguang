# 拾光集 · SHIGUANG

一个人的数字花园：写技术，也写审美。纯静态个人博客，**一套内容，三种气质**——科技风、古风、简约风，可在页面右上角随时切换，选择保存在浏览器本地。

- 🌐 线上地址：https://lies-pd.github.io/shiguang/
- 🧱 技术：原生 HTML + CSS + JavaScript，零依赖、零构建
- 📱 响应式：桌面 / 平板 / 手机
- ♿ 细节：键盘可达、`prefers-reduced-motion`、打印样式、语义化标签

## 目录结构

```
shiguang/
├── index.html              首页
├── posts.html              文章归档（支持搜索与标签筛选）
├── about.html              关于
├── 404.html                自定义 404
├── favicon.svg             站点图标
├── .nojekyll               关闭 GitHub Pages 的 Jekyll 处理
├── assets/
│   ├── css/style.css       全部样式（三套主题变量 + 组件）
│   └── js/main.js          主题切换、搜索筛选、阅读进度、代码复制
└── posts/
    ├── terminal-stars.html
    ├── ink-and-pixel.html
    ├── less-is-more.html
    └── tech-stack-2026.html
```

## 本地预览

项目没有构建步骤，任选一种：

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .
```

然后访问 <http://localhost:8080>。

## 三种主题怎么实现的

`assets/css/style.css` 顶部用 `html[data-theme="tech|classic|minimal"]` 三组 CSS 变量定义颜色、字体、圆角、阴影；组件只引用变量，不写死颜色。切换时 JS 只做一件事：

```js
document.documentElement.setAttribute('data-theme', 'classic');
localStorage.setItem('sg-theme', 'classic');
```

新增主题 = 复制一组变量 + 少量主题专属装饰（如古风的竖排标题、科技风的网格背景）。

## 写一篇新文章

1. 复制 `posts/less-is-more.html`，改标题、正文、日期与标签。

2. 在 `posts.html` 里加一张卡片：

```html
<article class="post-card" data-post data-title="你的标题" data-tags="设计 工具">
  <div class="card-top"><span class="card-idx">05</span><time datetime="2026-12-01">2026.12.01</time></div>
  <h3><a href="posts/your-post.html">你的标题</a></h3>
  <p>摘要，两三句即可。</p>
  <div class="card-foot">
    <div class="card-tags"><span class="tag">设计</span></div>
    <span class="card-arrow" aria-hidden="true">→</span>
  </div>
</article>
```

3. （可选）在 `index.html` 的「最近写下的」里换成新文章，并同步更新 `posts.html` 顶部的筛选标签。

## 自定义

| 想改什么 | 改哪里 |
| --- | --- |
| 站名、标语 | 各页面 `.brand-text`、`hero h1`、`<title>` |
| 配色 | `style.css` 顶部的三组 CSS 变量 |
| 页脚版权 | 各页面 `footer-brand` 与 `data-year` |
| GitHub 链接 | 所有 `data-github-link` 的 `href` |
| 联系方式 | `about.html` 的 `.contact-list` |

## 部署

推送到 GitHub 的 `main` 分支，在仓库 **Settings → Pages** 中选择 `Deploy from a branch` → `main` / `root` 即可。每次推送自动发布，通常 1 分钟内生效。

> 若仓库名不是 `shiguang`，请同步修改 `404.html` 中的 `/shiguang/` 前缀。

## License

MIT

