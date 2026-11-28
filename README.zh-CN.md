<div align="center">

# JD 收集箱 · JD Collector

### 看到喜欢的岗位，点一下就存好。之后慢慢比，或者让 AI 帮你挑。

免费 · 不用安装 · 不用注册 · 岗位只存在你自己电脑上

**[▶ 马上试用](https://yushawnchen.github.io/jd-collector/)** · [English](README.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

<img src="docs/images/demo.gif" alt="在岗位页点「Grab JD」，回来按 ⌘V，岗位就存进列表了" width="100%">

</div>

## 为什么做它

找工作的时候：标签页开了一大堆，岗位要一条条手动抄进表格，想回头再看时，岗位已经下架了。

JD 收集箱把整条岗位存进你电脑上的一张表。存好以后，可以打星、比较，也可以一次性全部交给 AI 分析。

## 怎么用

| 1. 装按钮 | 2. 在岗位页点它 | 3. 回来粘贴 |
| --- | --- | --- |
| 把「Grab JD」拖到书签栏，只用做一次。 | 在 LinkedIn 或任何招聘页，点一下「Grab JD」。 | 回到 JD 收集箱，按 ⌘V（Windows 按 Ctrl+V），就存好了。 |

30 秒就能设置好。页面会一步步带你做，每一步都能当场练习。

<img src="docs/images/job-list-zh.png" alt="存好的岗位都在一张表里，能看到类型、语言要求、你的星级和来源" width="100%">

## 能做什么

- **整条岗位都存下来。** 职位、公司、地点、薪资、截止日和完整描述，不只是一个随时会失效的链接。
- **常用招聘网站都能用。** LinkedIn、Indeed、Pracuj.pl、Just Join IT，还有大部分公司官网的招聘页。其他网站：先选中文字，再点按钮。
- **帮你看语言要求。** 每个岗位要什么语言一眼就能看到，还能把要求你不会的语言的岗位藏起来。
- **帮你做选择。** 给岗位打 1–5 星、写备注、搜索、筛选。
- **不会存重复。** 同一个岗位存第二次，它会提醒你。
- **随时带走。** 导出成 Excel 表格，或者导出成可以直接给 AI 的文件。
- **中英双语。** 手机上也能用：复制岗位描述，粘贴进来就行。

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

- **岗位不会离开你的电脑。** 没有服务器、没有账号、不做任何统计。
- **页面根本连不上网。** 我们把页面锁住了，它没法连接任何网站。就算有 bug，也没法把你的数据发出去。
- **想要的话，再存一份。** 在 Chrome 或 Edge 里选一个电脑上的文件夹，每次改动都会存进去，每天还有一份备份。
- **按钮只读不写。** 它只读取你正在看的岗位页，把岗位复制下来，不做别的。[看它的代码](src/bookmarklet/grab.js)，只有一个短文件。

## 常见问题

**真的免费吗？**
完全免费，而且开源（MIT 许可）。

**支持哪些浏览器？**
电脑上的 Chrome、Edge、Brave、Arc、Safari。「存到文件夹」需要 Chrome 或 Edge；用其他浏览器的话，记得时不时导出一份备份。

**某个招聘网站抓不到，怎么办？**
先用鼠标选中岗位描述，再点「Grab JD」。也请[告诉我们是哪个网站](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml)，我们来适配。

**国内打不开网址？**
下载 [`docs/index.html`](docs/index.html)，双击打开就能用，功能完全一样。

## 一起把它变得更好

最有帮助的是**让它支持更多招聘网站**：每个网站只是 [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js) 里的几行代码。发给我们一个抓不到的岗位链接，或者直接提 PR 都可以。翻译文字在 [`src/lib/i18n.tsx`](src/lib/i18n.tsx)。

```bash
npm install
npm run dev      # 在 http://localhost:5173 试你的改动
npm run build    # 生成单文件网站：docs/index.html
```

## 觉得好用？

如果它帮你省了时间，**点个 ⭐ Star**，能让更多找工作的人发现它。

---

MIT © 2026 Yushawn。JD 收集箱是独立的小工具，和 LinkedIn、Indeed 等招聘网站没有任何关系。
