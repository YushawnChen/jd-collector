<div align="center">

# JD 收集箱 · JD Collector

### 几分钟收集 30 个岗位，再让 AI 告诉你它们共同要求什么。

手动复制要半小时。免费、不用注册，岗位只存在你自己电脑上。

**[▶ 马上试用](https://yushawnchen.github.io/jd-collector/)** · [English](README.md)

[![GitHub stars](https://img.shields.io/github/stars/YushawnChen/jd-collector?style=flat)](https://github.com/YushawnChen/jd-collector/stargazers)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)
[![比手动节省 92% 时间](https://img.shields.io/badge/%E6%AF%94%E6%89%8B%E5%8A%A8%E8%8A%82%E7%9C%81-92%25%20%E6%97%B6%E9%97%B4-brightgreen)](#为什么有用)

<img src="docs/images/demo.gif" alt="在岗位页点「Grab JD」，回来按 ⌘V，岗位就存进列表了" width="100%">

</div>

**为什么做它：** 我想知道 30 个目标岗位共同要求什么技能。手动一个个复制，一个大约 1 分钟，一共花了半小时。所以我做了这个免费工具：每个岗位点一下，几分钟收集完，最后导出一个文件交给 AI。

## 它负责哪一步

| 步骤 | 谁来做 |
| --- | --- |
| 1. 找到喜欢的岗位 | 你，在 LinkedIn 或任何招聘网站 |
| 2. 把每个岗位存下来 | **JD 收集箱**：每个岗位点一下 |
| 3. 得到一个干净的文件 | **JD 收集箱**：点一下导出 |
| 4. 分析这些岗位 | 你的 AI（ChatGPT、Claude、Codex…）或者 Excel |

JD 收集箱不做分析。它保证你喜欢的每个岗位都完整、整齐地交到 AI 手上。

## 为什么有用

手动存一个岗位：选中文字、复制、粘进文档、整理格式、补上链接，大约 1 分钟。

|  | 手动 | 用 JD 收集箱 |
| --- | --- | --- |
| 每个岗位多久 | 大约 1 分钟 | **大约 5 秒** |
| 30 个岗位 | 大约 30 分钟 | **不到 3 分钟** |
| 最后得到什么 | 一份乱糟糟的文档 | **一个文件：完整描述、公司、地点、链接、截止日** |

<sub>手动存一个真实岗位，我们实测大约 1 分钟。</sub>

## 怎么用

| 1. 装按钮 | 2. 在岗位页点它 | 3. 回来粘贴 |
| --- | --- | --- |
| 把「Grab JD」拖到书签栏，只用做一次。 | 在 LinkedIn 或任何招聘页，点一下「Grab JD」。 | 回到 JD 收集箱，按 ⌘V（Windows 按 Ctrl+V）。 |

30 秒就能设置好，页面会一步步带你做。

<img src="docs/images/job-list-zh.png" alt="存好的岗位都在一张表里，能看到类型、语言要求、你的星级和来源" width="100%">

存够了，点 **导出 → JSON 文件**。这就是交给 AI 的文件。

## 然后，在你的 AI 里

上传文件、贴上简历，发送下面这段话。它参考了 [Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/long-context-tips) 和 [OpenAI](https://help.openai.com/en/articles/6654000-best-practices-for-prompt-engineering-with-the-openai-api) 的提示词指南：资料放前面、问题放最后，并让 AI 引用岗位原文，不靠猜。

```text
附件是我收藏的岗位。我的简历在下面。

<cv>
（在这里粘贴你的简历）
</cv>

我想知道这些岗位到底要求什么，以及我还缺什么。
1. 列出这些岗位里出现的要求，把意思相同的合并。
   每条写上：有几个岗位提到，并摘一句岗位原文。
2. 把每条要求和我的简历对比：已具备 / 部分具备 / 缺少。
   简历里看不出来的，写"简历未体现"，不要猜。
3. 指出最要紧的 3 个短板，每个给一个补上的办法。

先用表格回答，再写这 3 个短板。
```

## 能做什么

- **整条岗位都存下来：** 职位、公司、地点、薪资、截止日和完整描述。
- **常用招聘网站都能用：** LinkedIn、Indeed、Pracuj.pl、Just Join IT、飞书招聘、Moka，还有大部分公司官网，中英文岗位都行。其他网站：先选中文字，再点按钮。
- **帮你整理：** 打星、备注、搜索，还能按你会的语言筛选。
- **不会存重复：** 同一个岗位存第二次，它会提醒你。
- **导出：** 给 AI 的 JSON 文件，或者给 Excel 的 CSV 表格。

## 数据安全吗？

安全。岗位只存在你电脑上：没有服务器、没有账号、不做统计。页面被锁住了，根本连不上网。按钮只读取你正在看的岗位页，[它的代码](src/bookmarklet/grab.js)只有一个短文件。只有你自己发给 AI 时，文件才会离开你的电脑。

## 常见问题

**免费吗？** 免费，而且开源（MIT 许可）。

**支持哪些浏览器？** 电脑上的 Chrome、Edge、Brave、Arc、Safari。

**某个网站抓不到？** 先选中岗位描述，再点「Grab JD」。也请[告诉我们是哪个网站](https://github.com/YushawnChen/jd-collector/issues/new?template=site-not-working.yml)。

**国内打不开网址？** 下载 [`docs/index.html`](docs/index.html)，双击打开就能用。

## 一起把它变得更好

最有帮助的是**支持更多招聘网站**：每个网站只是 [`src/bookmarklet/grab.js`](src/bookmarklet/grab.js) 里的几行代码，再在 `tests/fixtures/` 里存一个示例页面。

```bash
npm install
npm run dev      # 在 http://localhost:5173 试你的改动
npm test         # 检查规则，并在存好的岗位页上跑一遍「Grab JD」
npm run build    # 生成单文件网站：docs/index.html
```

## 总结一下

JD 收集箱把半小时的复制粘贴变成几分钟，让你直接问 AI：梦想岗位们共同要求什么。

如果它帮你省了时间，**点个 ⭐ Star**，能让更多找工作的人发现它。

---

MIT © 2026 Yushawn。JD 收集箱是独立的小工具，和 LinkedIn、Indeed 等招聘网站没有任何关系。
