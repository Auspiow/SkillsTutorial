# SkillsTutorial

2026 年秋冬学期浙江大学计算机学院朋辈辅学「技能拾遗」课程仓库。

课程主页：https://slides.auspiow.top/SkillsTutorial/

本课程旨在介绍一些计算机专业学习与开发过程中常用、实用，但传统课程中较少系统讲授的技能，包括 Git、Linux、Markdown 等工具与工作流。

## 课程内容

| 课程 | 主题 | Slides | PDF |
| --- | --- | --- | --- |
| Lec 0 | 课程前瞻 | [Slides](https://slides.auspiow.top/SkillsTutorial/slides/lec0/) | [PDF](https://slides.auspiow.top/SkillsTutorial/pdf/lec0.pdf) |
| Lec 1 | Git 与 GitHub | [Slides](https://slides.auspiow.top/SkillsTutorial/slides/lec1/) | [PDF](https://slides.auspiow.top/SkillsTutorial/pdf/lec1.pdf) |
| Lec 2 | Linux 及其工作流 | [Slides](https://slides.auspiow.top/SkillsTutorial/slides/lec2/) | [PDF](https://slides.auspiow.top/SkillsTutorial/pdf/lec2.pdf) |
| Lec 3 | Markdown 与文档写作 | [Slides](https://slides.auspiow.top/SkillsTutorial/slides/lec3/) | [PDF](https://slides.auspiow.top/SkillsTutorial/pdf/lec3.pdf) |
| Lec 4 | AI | TBD | TBD |

具体课程安排请参见[课程主页](https://slides.auspiow.top/SkillsTutorial/)。

## 构建与部署

课程使用 [reveal-md](https://github.com/webpro/reveal-md) 编写与构建幻灯片。
*特别感谢 [@TonyCrane](https://tonycrane.cc/) 开源的[模板](https://github.com/TonyCrane/slide-template)*

1. Clone 仓库：

   ```bash
   git clone https://github.com/Auspiow/SkillsTutorial.git
   cd SkillsTutorial
   ```

2. 安装依赖：

   ```bash
   npm install
   ```

3. 使用 Makefile（本地预览与导出）：

   ```bash
   make watch lec0            # 实时预览 lec0
   make print                 # 导出全部课程的 PDF（本地忽略，不入库）
   make static                # 导出全部课程的静态网站（本地忽略，不入库）
   make all                   # 同时导出全部课程的 PDF 和静态网站
   make clean                 # 清理本地生成的构建产物
   ```

仓库仅追踪源码（`slides-src/`、`assets/`、`index.html` 等），推送到 `main` 分支后由 GitHub Actions 自动构建全部 Slides 与 PDF 并部署到课程网站。

## 阅读

幻灯片使用 [reveal.js](https://revealjs.com/) 展示。

- 使用方向键切换幻灯片。
- 按 `Esc` 键进入幻灯片总览。
- 按 `?` 键查看快捷键。

## License

This project is licensed under the MIT License.
