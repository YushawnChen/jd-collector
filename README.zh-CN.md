<div align="center">

# JD 收集箱 · JD Collector

### 一键把岗位存进一张表。

比复制粘贴省 92% 的时间。免费、不用注册，岗位只存在你自己电脑上。

**[▶ 马上试用](https://yushawnchen.github.io/jd-collector/)** · [English](README.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![比手动节省 92% 时间](https://img.shields.io/badge/%E6%AF%94%E6%89%8B%E5%8A%A8%E8%8A%82%E7%9C%81-92%25%20%E6%97%B6%E9%97%B4-brightgreen)](#为什么有用)

<img src="docs/images/demo.gif" alt="在岗位页点「Grab JD」，回来按 ⌘V，岗位就存进列表了" width="100%">

</div>

**一句话：** 看到喜欢的岗位，点一下按钮，整条岗位就存进你的表里。之后可以慢慢对比，也可以整批交给 AI，让它告诉你先投哪个。

## 为什么有用

手动存一个岗位，大约要 5 步：选中文字、复制、切到文档、粘贴、补上链接。每个岗位大约 1 分钟，每次都得重来。

|  | 手动 | 用 JD 收集箱 |
| --- | --- | --- |
| 每个岗位几步 | 大约 5 步 | **3 步** |
| 每个岗位多久 | 大约 1 分钟 | **大约 5 秒** |
| 30 个岗位 | 大约 30 分钟 | **不到 3 分钟** |

还有复制粘贴给不了的：

- **全在一张表里。** 能排序、能筛选、能打星。
- **语言要求帮你找好。** 每个岗位要什么语言，一眼就能看到。
- **不怕岗位下架。** 公司把岗位撤了，你存的还在。

<sub>手动存一个真实岗位，我们实测大约 1 分钟。岗位越长、页面越乱，手动越慢。</sub>

## 怎么用

| 1. 装按钮 | 2. 在岗位页点它 | 3. 回来粘贴 |
| --- | --- | --- |
| 把「Grab JD」拖到书签栏，只用做一次。 | 在 LinkedIn 或任何招聘页，点一下「Grab JD」。 | 回到 JD 收集箱，按 ⌘V（Windows 按 Ctrl+V）。 |

30 秒就能设置好，页面会一步步带你做。

<img src="docs/images/job-list-zh.png" alt="存好的岗位都在一张表里，能看到类型、语言要求、你的星级和来源" width="100%">

## 能用它做什么

- **整条岗位都存下来：** 职位、公司、地点、薪资、截止日和完整描述。
- **常用招聘网站都能用：** LinkedIn、Indeed、Pracuj.pl、Just Join IT、飞书招聘、Moka，还有大部分公司官网。中文岗位也能识别。其他网站：先选中文字，再点按钮。
- **帮你挑岗位：** 打星、写备注、搜索，还能把要求你不会的语言的岗位藏起来。
- **不会存重复：** 同一个岗位存第二次，它会提醒你。
- **随时带走：** 导出成 Excel 表格，或者导出成给 AI 的文件。
- **中英双语，** 电脑和手机都能用。

## 让 AI 帮你挑

点 **导出 → JSON 文件**，把文件和下面这段话一起发给 ChatGPT、Claude、Kimi 或任何 AI：

```text
这是我收藏的岗位。我的情况：<专业、技能、会的语言、想去的城市>。
1. 按和我的匹配程度，从高到低排序，每个打 0–100 分。
2. 每个岗位写出：为什么适合我、我还缺什么技能、要求什么语言、截止日期。
3. 告诉我最该先投哪 3 个，每个申请要重点写什么。
先用表格回答，再给一个简短的计划。
```

## 数据安全吗？

安全。

- **岗位只存在你电脑上。** 没有服务器、没有账号、不做任何统计。
- **页面根本连不上网。** 我们把它锁住了，它没法把任何东西发出去，出 bug 也不会。
- **按钮只读不写。** 它只读你正在看的岗位页，把岗位复制下来。[它的代码](src/bookmarklet/grab.js)只有一个短文件。

在 Chrome 或 Edge 里，还可以选一个文件夹，每次改动都会再存一份，每天另有一份备份。

## 常见问题

**免费吗？**
免费，而且开源（MIT 许可）。

**支持哪些浏览器？**
电脑上的 Chrome、Edge、Brave、Arc、Safari。「存到文件夹」需要 Chrome 或 Edge。

**某个招聘网站抓不到？**
先选中岗位描述，再点「Grab JD」。也请[告诉我们是哪个网站](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml)，我们来修。

**国内打不开网址？**
下载 [`docs/index.html`](docs/index.html)，双击打开就能用，功能一样。

## 一起把它变得更好

最有帮助的是**让它支持更多招聘网站**：每个网站只是 [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js) 里的几行代码。发给我们一个抓不到的链接，或者直接提 PR 都行。翻译文字在 [`src/lib/i18n.tsx`](src/lib/i18n.tsx)。

```bash
npm install
npm run dev      # 在 http://localhost:5173 试你的改动
npm test         # 检查规则，并在存好的岗位页上跑一遍「Grab JD」（tests/fixtures）
npm run build    # 生成单文件网站：docs/index.html
```

想适配新网站？把它的一个岗位页（去掉个人信息）存进 `tests/fixtures/`，照着其他测试加一条就行。

## 总结一下

JD 收集箱把"复制、粘贴、整理，再来一遍"变成点一下。存岗位的时间省下来，留给挑岗位、写申请。

如果它帮你省了时间，**点个 ⭐ Star**，能让更多找工作的人发现它。

---

MIT © 2026 Yushawn。JD 收集箱是独立的小工具，和 LinkedIn、Indeed 等招聘网站没有任何关系。
