# Akira

一个基于 [Attila](https://github.com/zutrinken/attila) 的 [Ghost](https://github.com/tryghost/ghost/) 5.x / 6.x 中文主题，和 Attila 一样，是强调内容的简约主题。

具体效果可参见 [我的博客](https://zoomyale.com/)。

在原主题的基础上，Akira 主要针对中文显示效果做了调整，包括中文排版、样式优化，保留了社交账号图标配置与 Gitalk 评论支持，并同步了新版 Attila 的 Ghost 5.x 特性（移除 jQuery、原生搜索、会员 Portal、原生评论、浅/深色手动切换与后台主题配置等）。

## 截图

![screenshot.jpg](https://i.loli.net/2020/05/06/CqUyxLacTS4zifP.jpg)

## 特性

Akira 专属特性：

* 支持[汉字标准格式](https://hanzi.pro/)（Han.css）
* 为中文阅读优化的排版与字号间距
* 适配各系统的中文无衬线黑体（同时兼容 Ghost 5 自定义字体）
* 可自定义的顶栏社交账号链接及图标
* 带导航的错误 / 404 页
* 支持 [Gitalk](https://gitalk.github.io/)（自适应暗黑模式与 Ghost 主题色，可在后台开关）

基于 Attila 3.9.x 同步的 Ghost 5.x 特性：

* 完整兼容 Ghost 5.x 与 Ghost 6.x（`card_assets`、Lexical 宽幅/全宽与引文卡片、自定义主题设置、主题色与自定义字体）
* 纯原生 JavaScript 实现（移除 jQuery，体积更小、加载更快）
* 浅色 / 深色 / 跟随系统 三态主题切换
* Ghost 原生站内搜索（`data-ghost-search`）
* Ghost 原生会员（Portal）与原生评论（`{{comments}}`）支持
* 文章顶部阅读进度条
* 带行号的代码高亮（Highlight.js v11，仅在含代码块的页面按需懒加载）
* 支持通过主题后台配置 [Disqus](https://disqus.com/) 与分享按钮

## 设置语言

Akira 是专为中文展示优化的主题，建议在 Ghost 后台 **Settings > General > Publication Language** 中，将语言设置为 `zh`。

## Ghost 5.x 主题配置

在 Ghost 后台 **Settings > Design & branding > Theme** 中可直接配置以下选项：

* **Color scheme**：`System`（跟随系统）/ `Light` / `Dark`
* **Darkmode accent color**：暗黑模式下的主题强调色
* **Disqus shortname**（Post）：配置 Disqus 站点短名
* **Enable gitalk**（Post）：是否加载 Gitalk 静态资源（使用 Ghost 原生评论或 Disqus 时建议关闭以减少资源体积）
* **Post share**（Post）：文章分享方式（`Disabled` / `Native` 系统原生分享 / `Default` 社交分享图标）

## 社交账号配置

![icons.png](https://i.loli.net/2020/05/06/vAd7U4QtcbKuCn9.png)

Akira 支持在顶栏右侧配置社交账号及图标，方法如下：

1. 进入 Ghost 后台的 **Settings > Navigation**
2. 在 **Secondary Navigation** 中配置标签（导航项名称）和社交链接，目前支持的社交账号有：

| 社交账号          | 标签（不区分大小写）    |
|---------------|---------------|
| Twitter       | twitter       |
| Facebook      | facebook      |
| GitHub        | github        |
| LinkedIn      | linkedin      |
| StackOverflow | stackoverflow |
| Instagram     | instagram     |
| Tumblr        | tumblr        |
| Dribbble      | dribbble      |
| Behance       | behance       |
| Slack         | slack         |
| Steam         | steam         |
| Reddit        | reddit        |
| GitLab        | gitlab        |
| Telegram      | telegram      |
| Podcast       | podcast       |
| 微信            | wechat        |
| 新浪微博          | weibo         |

## 评论配置

Akira 同时兼容 Ghost 5 原生评论、Disqus 与 Gitalk：

### 1. Ghost 原生评论

直接在 Ghost 后台 **Settings > Membership > Commenting** 中开启即可；若不使用 Gitalk，可在主题设置中关闭 **Enable gitalk**。

### 2. Disqus

在 Ghost 后台主题设置中的 **Disqus shortname** 填入你的 Disqus shortname（同样兼容旧版通过 Code Injection 注入 `var disqus = 'YOUR_DISQUS_SHORTNAME';` 的方式）。

### 3. Gitalk

1. 创建 GitHub Application（[点击申请](https://github.com/settings/applications/new)），`Authorization callback URL` 填写博客域名
2. 确保主题设置中的 **Enable gitalk** 为开启状态
3. 进入 Ghost 后台的 **Code injection**，将配置代码加入 **Site Footer**（详细说明参见[官方文档](https://github.com/gitalk/gitalk/blob/master/readme-cn.md)）：

```html
<script>
  var gitalk = new Gitalk({
    clientID: 'GitHub Application Client ID',
    clientSecret: 'GitHub Application Client Secret',
    repo: 'GitHub repo',
    owner: 'GitHub repo owner',
    admin: ['GitHub repo owner and collaborators'],
    id: location.pathname,
    language: 'zh-CN'
  });
</script>
```

> 注：若同时配置了 Disqus 与 Gitalk，外置评论区会优先使用 Disqus。

## 主题开发

安装依赖：

```bash
npm install
```

开发监听：

```bash
npm run dev
```

构建生产资源：

```bash
npm run build
```

检查 Ghost 5.x & 6.x 主题兼容性：

```bash
npm test
```

构建并打包主题 zip：

```bash
npm run zip
```

打包后的主题文件会输出到 `dist/akira.zip`，可直接上传到 Ghost 后台。

## License

[MIT License](https://github.com/zutrinken/attila/blob/master/LICENSE)
