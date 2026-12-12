# Chien-Shiung Wu Digital Exhibition / 健雄薪火 · 吴健雄科学家精神数字展馆

A digital exhibition marking 70 years since the breakthrough in Chien-Shiung Wu’s parity experiment.

东南大学吴健雄学院第一党支部主办，纪念吴健雄宇称不守恒实验取得重大突破 70 周年。

**[Visit the exhibition / 进入展馆](https://eiyaeya.github.io/jianxiong-xinhuo/)**

## Status and features / 项目状态与功能

The static exhibition includes a 3D bronze bust, ten archival photographs across five chapters, 27 student essays, community science activities and a quiz.

静态展馆收录交互式三维铜像、五章十幅历史照片、27 篇学生心得、社区科普实践与知识问答。

## Quick start / 快速开始

Open `docs/index.html` on the `codex/initial-import` publishing branch. No build or package installation is required. GitHub Pages serves its `/docs` directory.

在发布分支 `codex/initial-import` 打开 `docs/index.html`，无需构建或安装依赖。GitHub Pages 使用该分支的 `/docs` 目录。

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
