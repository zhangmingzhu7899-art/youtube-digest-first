# 口播选题工坊（Creator Studio）

面向短视频创作者的本地小工具：输入你的赛道，一键生成**选题、口播稿、封面标题**。
当前内置示例面向「英语教育 × 西安小初家长 × 真人出镜口播」，所有输入都可改。

## 怎么用（macOS）

### 方式一：双击启动（推荐）

1. 双击 `start.command` 文件。
   - 第一次双击可能被 macOS 拦截：**右键 → 打开 → 打开**。
2. 浏览器会自动打开 `http://localhost:8790`。
3. 在页面里粘贴你的 **DeepSeek API Key**（保存在本机浏览器，不会外传）。
4. 点「🎯 生成选题」或「✨ 一键生成全部」。

### 方式二：终端启动

```bash
cd tools/creator-studio
node server.js
```

然后浏览器打开 `http://localhost:8790`。

## 为什么需要本地服务器

DeepSeek API 不允许浏览器网页直接跨域调用，所以本工具用一个零依赖的
Node 服务器（`server.js`）把请求转发到 `https://api.deepseek.com`。
你的 API Key 只经过你自己的电脑，不会上传到任何第三方。

## 文件说明

- `server.js` — 本地服务器 + DeepSeek 代理（只用 Node 内置模块，无第三方依赖）
- `index.html` — 工具界面（自包含，无外部 CDN）
- `start.command` — macOS 双击启动脚本

## 成本

每次生成 20 个选题约几分钱（取决于 DeepSeek 当前价格），用的是你自己的 Key。

## 以后可以加

- 爆款拆解（结合 YouTube Digest 拉对标视频字幕 → 分析钩子结构）
- 历史选题去重 / 灵感库
- 口播稿导出为剪映/提词器格式
- 定时批量生成（一次生成一周的选题）
