# Chien-Shiung Wu Learning Platform / 健雄薪火 · 吴健雄科学家精神学习平台

A collection of photographs, research papers, student essays and science outreach activities. The current feature marks 70 years since the breakthrough in Chien-Shiung Wu’s parity experiment.

东南大学吴健雄学院第一党支部主办。平台常设生平图展、科学探索、青年共读、科普实践和学习资源。本期首页为纪念吴健雄宇称不守恒实验取得重大突破 70 周年图片展。

**[Visit the platform / 进入平台](https://eiyaeya.github.io/jianxiong-xinhuo/)**

## Status and features / 项目状态与功能

The static exhibition includes a 3D bronze bust, ten archival photographs across five chapters, 27 student essays, community science activities and a quiz.

平台收录交互式三维铜像、五章十幅历史照片、27 篇学生心得、社区科普实践与知识问答。图录导读与原展板分开，学习资源可直接打开原始论文、实验记录和校史资料。

## Quick start / 快速开始

Open `docs/index.html` on the `codex/initial-import` publishing branch. No build or package installation is required. GitHub Pages serves its `/docs` directory.

在发布分支 `codex/initial-import` 打开 `docs/index.html`，无需构建或安装依赖。GitHub Pages 使用该分支的 `/docs` 目录。

## 维护首页与栏目

编辑 [docs/collection.js](docs/collection.js) 开头的 `homeEdition`。保留 `'exhibition'` 展示纪念图片展，改为 `'daily'` 切到日常共读。更换专题时，复制 `editions` 内的一组内容，换一个名称，再把 `homeEdition` 设为该名称。每次更改后打开首页和主按钮检查结果。

| 设置 | 含义 |
| --- | --- |
| `label`、`period` | 题签与年份。年份可留空字符串 |
| `description` | 主题说明，建议一行 |
| `action`、`target` | 主按钮文字与跳转位置，可指向 `#preface`、`#chapter-3`、`#science`、`#voices`、`#practice` 或 `#learn` |

首页手动切换，原展板的 `#preface` 与 `#chapter-1` 至 `#chapter-5` 保持不变。请保留 `chapters` 和 `photos` 的顺序，每章对应两幅照片。原展板文字在 `foreword` 和 `histories` 中。

新增共读文章时在 `letters` 末尾按现有字段追加，核对署名与授权。姓名用作单篇链接的标识，同名文章需先区分署名。数量与前后篇链接自动更新。实践记录、课程与题目分别在 [docs/museum.js](docs/museum.js) 的 `events`、`lessons`、`questionBank` 中。

Keep semesters and activities in `events` newest first. Each entry contains the photo filename stem, date, title, location, photo description, introduction and remaining paragraphs. Leave the location empty if unconfirmed. For a text cover, leave the photo field empty and use a question as the description.

践行篇的 `events` 按学期分组，学期与活动都从新到旧排列。每场依次填写照片文件名（不含 `.webp`）、活动日期、标题、地点、图片说明、导读及后续各段。地点未确认就留空。没有现场照时将文件名留空，在图片说明处填写一个课堂问题作封面。切换学期后核对场次，并逐一打开实录检查图文。

题库共 20 道题，开始或重答时随机抽取 5 道，单轮内不重复。每题依次填写题干、三个选项、正确选项序号（从 0 开始）和解析。调整题库或课程数量后，同步更新 [docs/index.html](docs/index.html) 中的介绍。

## Files and requirements / 文件与环境

- `docs/index.html`, `docs/museum.css` — layout and styling / 展厅结构与样式
- `docs/collection.js`, `docs/museum.js` — texts, navigation, chapter links and quiz / 展陈文字、导航、展板链接与问答
- `docs/bronze.js`, `docs/assets/` — WebGL viewer, model, images, fonts and QR generator / 铜像渲染、模型、图像、字体与二维码生成器

Use a modern browser. Without WebGL, the bust is shown as a still image. External readings need internet access.

请用现代浏览器访问。不支持 WebGL 时显示铜像静态图，外部阅读材料需联网。

## Validation / 验证

Open `#chapter-3` and check that 1956 is selected. Switch between all 27 authors in `#voices`. Check the QR codes on the target network before printing.

打开 `#chapter-3` 检查是否选中 1956 年，在 `#voices` 切换 27 位作者。印刷前请在实际观展网络下逐一扫码测试。

## Data and license / 数据与许可

Only exhibition files are included. Do not upload sign-in sheets, contact details or internal documents. No project license has been selected. Third-party materials retain their respective terms, including the [font license](docs/assets/OFL.txt) and [QR generator notice](docs/assets/qr.js).

仓库仅包含展馆内容。请勿上传签到表、联系方式或内部文档。项目暂未选择开源许可证。字体、二维码生成器、图片等第三方材料沿用各自的使用条款。
