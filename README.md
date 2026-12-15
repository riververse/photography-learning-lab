# 光影实验室 · RIVER

[光影实验室](https://riververse.github.io/photography-learning-lab/) · [38 节实拍练习](https://riververse.github.io/photography-learning-lab/#practice) · [江河奔涌首页](https://riververse.github.io/signal-learning-lab/start/)

可以先选一个想解决的拍摄问题，用手机拍两张对照，再回到取景器验证。也可以从 5 幅实拍作品开始，在 6 个实验里调参数、读案例、做判断并记下试拍结果。

## 作品拆解与取景练习

在封面点「拆解这张照片」，也可以打开[作品拆解](https://riververse.github.io/photography-learning-lab/#compose)。先看几秒，再依次打开视觉中心、观看动线和光线方向。重复点击会隐藏标记。用滑块放大、拖动照片平移，也可以让照片获得焦点后用方向键移动，按住 Shift 加大步幅。点「原片」回到完整画面。

从[晨光中的群峰](https://riververse.github.io/photography-learning-lab/#compose/teton)练视觉重心，到[湖面倒影](https://riververse.github.io/photography-learning-lab/#compose/lake)练对称，再试[云与雪峰](https://riververse.github.io/photography-learning-lab/#compose/range)的留白、[暮色山谷](https://riververse.github.io/photography-learning-lab/#compose/sunset)的前景与[花中的蜂](https://riververse.github.io/photography-learning-lab/#compose/bee)的细节。点「对照两种取景」，比较自己的裁法和两个参考版本，检查主体、边缘与环境的取舍。

画面与标记使用同一组原片坐标。光线方向是根据亮面和阴影给出的读片提示，未测量现场灯位。对比练习全部来自同一张原片，没有改变曝光或机位。裁剪草稿仅在当前页面的内存中保留，刷新后重置。每张作品的学习反馈单独保存。

## 38 节实拍练习

每节给出一个日常场景，讲清问题、原因、调整方式、对拍步骤和验收标准。按 `#practice/练习ID` 可分享单独一节。实拍任务和取景器实验分别计数。

| 组别 | 节数 | 先试一节 |
| --- | ---: | --- |
| A · 参数与曝光 | 9 | [曝光三角](https://riververse.github.io/photography-learning-lab/#practice/triangle) |
| B · 镜头与光学 | 8 | [透视关系](https://riververse.github.io/photography-learning-lab/#practice/perspective) |
| C · 摄影构图 | 8 | [前景与背景](https://riververse.github.io/photography-learning-lab/#practice/layers) |
| D · 光线与色彩 | 7 | [蓝调时刻](https://riververse.github.io/photography-learning-lab/#practice/blue) |
| E · 实战拍摄 | 6 | [微距摄影](https://riververse.github.io/photography-learning-lab/#practice/macro) |

## 6 个取景器实验

| 章节 | 交互 | 实拍目标 |
| --- | --- | --- |
| [曝光三角](https://riververse.github.io/photography-learning-lab/#exposure) | 控制快门、光圈和感光度，观察直方图 | 比较相近亮度下的运动边缘 |
| [焦距与视角](https://riververse.github.io/photography-learning-lab/#lens) | 横拖变焦，切换两种画幅 | 分离机位与焦距对背景的影响 |
| [取景与构图](https://riververse.github.io/photography-learning-lab/#frame) | 画框比例、位置与三分线 | 从同一机位改变地平线位置 |
| [用光与测光](https://riververse.github.io/photography-learning-lab/#light) | 点击取样，观察测光和补偿 | 练习亮窗前的剪影 |
| [对焦与景深](https://riververse.github.io/photography-learning-lab/#focus) | 估算可接受的清晰范围 | 拍刻度尺，比较前后边界 |
| [白平衡与后期](https://riververse.github.io/photography-learning-lab/#color) | 横拖前后对照分界线 | 比较中性还原与暖色氛围 |

## 本地预览与检查

本仓库可以单独运行。使用 Python 3 提供本地 HTTP 服务，Node.js 22 用于检查，无需安装前端依赖。在仓库根目录运行以下命令。

```sh
node test.cjs
python3 -m http.server 8080 --bind 127.0.0.1
```

Windows 已安装 Python 启动器时，将 `python3` 换成 `py -3`。两种预览方式任选其一，切换前用 Ctrl+C 停止当前服务。

| 启动服务的位置 | 首页 | 可直接刷新验证的内容 |
| --- | --- | --- |
| 仓库根目录 | [独立首页](http://127.0.0.1:8080/) | [三分法](http://127.0.0.1:8080/#practice/thirds) |
| 仓库的上一级，文件夹名为 `photography-learning-lab` | [模拟 Pages 路径](http://127.0.0.1:8080/photography-learning-lab/) | [三分法](http://127.0.0.1:8080/photography-learning-lab/#practice/thirds) |

请用 HTTP 打开页面。直接打开本地文件时浏览器可能拒绝画布取样。自动检查覆盖作品、实验和光学模型。预览时再从三分法进入构图实验，移动画框，核对网格和练习返回路径。

导航和学习记录脚本及样式都在本仓的 [assets/river/](assets/river/)。不需要另起总首页。学习记录只写入当前浏览器的本地存储，域名、协议或端口变化后使用各自的记录。清除站点数据会删除这些记录。

## 独立部署到 GitHub Pages

1. 在本仓库的 **Settings → Pages → Build and deployment** 中把 **Source** 设为 **GitHub Actions**。详见 [GitHub 自定义发布工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。
2. 推送 `main` 或手动运行 [pages.yml](.github/workflows/pages.yml) 后，先生成练习索引，再运行测试并检查脚本和更新清单。检查通过才会部署 `_site/`，其中包含首页、错误页、站点脚本与样式、图标、`updates.json`、`field-index.json`、`assets/` 和 [作品档案](SOURCES.md)。各仓库独立触发。
3. 从工作流的部署结果打开 [项目站预期地址](https://riververse.github.io/photography-learning-lab/)，核对上表的直达页面。在站点地址末尾加 `missing/example.html`，检查 [404 页面](404.html) 能回到本站。Python 自带静态服务器不会自动套用自定义错误页，本地可直接打开 `404.html`。详见 [GitHub 的 404 配置](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-custom-404-page-for-your-github-pages-site)。

## 维护方式

- `lessons.js` 维护实拍作品和实验课程，初始化 `window.RiverField`。`field-basics.js` 追加 A、B 组，`field-scenes.js` 追加 C、D、E 组。`field.js` 渲染实拍练习。更改顺序时保留稳定 ID，并检查每节的 `lab` 指向有效实验。
- `updates.json` 记录实验入口、标题、关键词和日期。修改外拍练习后，在仓库根目录运行 `node build-index.cjs` 更新 [field-index.json](field-index.json)，再运行 `node test.cjs`。总首页用这份独立索引搜索 38 节外拍练习。发布时会重新生成索引，无需把生成脚本部署到网页目录。
- `studio.js` 负责路由、转场与答题。选片索引保存在当前标签页，试拍笔记只写入当前浏览器的 `river.photo.note.章节ID`。清空站点数据会删除笔记。
- `optics.js` 负责实验控件和数值模型。曝光以 sRGB 成片反推近似线性强度，无法恢复丢失的 RAW 信息。景深仅按假设参数计算，不伪造照片对焦距离。各实验下方提供独立限制说明。
- `demo.js` 绘制独立的实验对照图。几何演示与实拍作品分开展示。`field.css` 与 `demo.css` 分别控制外拍练习和实验对照区。
- `compose.js` 维护五幅作品的分析、取景坐标、参考裁法与交互。`compose.css` 控制暗色读片台和手机适配。新增作品时同时检查 `test.cjs` 中的原片比例与取景边界。
- `studio.css` 提供暗色取景区、纸面阅读区、移动布局和减少动效适配。课程目录与翻页均有原生链接，不依赖手势。
- [照片来源、公开使用依据和技术参考](SOURCES.md)
