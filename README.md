# Akira

一个基于 [Attila](https://github.com/zutrinken/attila) 的 [Ghost](https://github.com/tryghost/ghost/) 中文主题，和 Attila 一样，是强调内容的简约主题。

在原主题的基础上，Akira 主要针对中文显示效果做了调整，包括中文排版、样式优化，保留了社交账号图标配置与 Gitalk 评论支持。

具体效果可参见 [我的博客](https://zoomyale.com/)。

## 截图

![screenshot.jpg](https://i.loli.net/2020/05/06/CqUyxLacTS4zifP.jpg)

## 特性

Akira 专属特性：

* 支持[汉字标准格式](https://hanzi.pro/)（Han.css）
* 为中文阅读优化的排版与字号间距
* 适配各系统的简繁中文无衬线黑体（同时兼容 Ghost 5/6 自定义字体）
* 可自定义的顶栏社交账号链接及图标
* 带导航的错误 / 404 页
* 支持 [Gitalk](https://gitalk.github.io/) 与 Ghost 原生评论（深浅色主题自动同步）
* 浅色 / 深色 / 跟随系统 三态主题切换
* 支持 Ghost 6 Portal 分享弹窗、原生分享与经典分享方式


## 设置语言

Akira 是专为中文展示优化的主题，建议在 Ghost 后台 **Settings > General > Publication Language** 中，将语言设置为 `zh`（简体中文）或 `zh-Hant`（繁体中文，与 Ghost 官方 i18n 标准一致）。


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
| 豆瓣            | douban        |
| 小红书           | xiaohongshu / xhs / rednote |

## 评论配置

Akira 同时兼容 Ghost 5/6 原生评论、Disqus 与 Gitalk：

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
    language: 'zh-CN' // 繁体中文可设为 'zh-TW'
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
