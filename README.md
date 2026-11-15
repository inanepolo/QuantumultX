# QuantumultX

个人使用的 Quantumult X 配置与资源。

## youtube/ —— 网页版 YouTube 去广告

适用于 Chrome / Safari 等浏览器访问 www.youtube.com 的场景。手机 App 端请继续使用原有规则集。

### 用法

在 Quantumult X 配置文件的 `[rewrite_remote]` 中加入：

```
https://raw.githubusercontent.com/inanepolo/QuantumultX/main/youtube/youtube-web.conf, tag=网页版油管去广告, update-interval=86400, opt-parser=true, enabled=true
```

然后重载配置。首次进入 YouTube 前请清除 youtube.com 的站点数据或使用新标签页，否则浏览器会继续使用缓存的旧页面。

### 文件

- `youtube-web.conf`：远程重写模块，声明 hostname 与匹配规则
- `youtube-adblock.js`：响应脚本，处理 `/youtubei/v1/*` 的 JSON 响应与首屏 HTML 中的广告字段

### 原理

网页版 YouTube 的广告位来自 `adPlacements` / `adSlots` / `playerAds` 等字段：JSON 接口里是文本 JSON，首屏则内嵌在 HTML 的 `ytInitialPlayerResponse` 中。脚本对 JSON 递归删除这些键，对 HTML 做括号配平扫描后替换为 `[]`，从而让播放器拿不到广告清单。
