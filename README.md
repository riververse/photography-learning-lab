# 光影实验室 · RIVER

[在线打开光影实验室](https://riververse.github.io/photography-learning-lab/)　·　[江河奔涌首页](https://riververse.github.io/signal-learning-lab/start/)

这是一个能对照真实摄影作品调参的中文摄影练习站。首页可左右拖动、按方向键或用箭头翻片，点击「进入取景器」后调参数，向下阅读案例、检查自己的判断并记下试拍结果。六课可单独收藏。

| 章节 | 交互 | 实拍目标 |
| --- | --- | --- |
| [曝光三角](https://riververse.github.io/photography-learning-lab/#exposure) | 控制快门、光圈和感光度，观察直方图 | 比较相近亮度下的运动边缘 |
| [焦距与视角](https://riververse.github.io/photography-learning-lab/#lens) | 横拖变焦，切换两种画幅 | 分离机位与焦距对背景的影响 |
| [取景与构图](https://riververse.github.io/photography-learning-lab/#frame) | 画框比例、位置与三分线 | 从同一机位改变地平线位置 |
| [用光与测光](https://riververse.github.io/photography-learning-lab/#light) | 点击取样，观察测光和补偿 | 练习亮窗前的剪影 |
| [对焦与景深](https://riververse.github.io/photography-learning-lab/#focus) | 估算可接受的清晰范围 | 拍刻度尺，比较前后边界 |
| [白平衡与后期](https://riververse.github.io/photography-learning-lab/#color) | 横拖前后对照分界线 | 比较中性还原与暖色氛围 |

## 本地预览与验证

在仓库父目录运行 `python -m http.server 8000 --bind 127.0.0.1`，再打开 http://127.0.0.1:8000/photography-learning-lab/ 。同级放置 signal-learning-lab 后可一并使用总首页的学习反馈。单独预览亦可完成全部照片实验与试拍笔记，缺少共用脚本时没有跨站自评。直接打开本地文件可能因浏览器画布安全限制无法取样。

仓库根目录运行 `node test.cjs` 检查六篇目录、图片、曝光和光学计算。无需第三方前端依赖。站点从 GitHub Actions 发布，首次部署需将 Pages 来源设为 GitHub Actions。

## 维护方式

- `lessons.js` 维护照片信息、课程、题目和实践任务。同步更新 `updates.json` 中的 ID、稳定地址、搜索词和日期。
- `studio.js` 负责路由、转场与答题。选片索引保存在当前标签页，试拍笔记只写入当前浏览器的 `river.photo.note.章节ID`。清空站点数据会删除笔记。
- `optics.js` 负责实验控件和数值模型。曝光以 sRGB 成片反推近似线性强度，无法恢复丢失的 RAW 信息。景深仅按假设参数计算，不伪造照片对焦距离。各实验下方提供独立限制说明。
- `studio.css` 提供暗色取景区、纸面阅读区、移动布局和减少动效适配。课程目录与翻页均有原生链接，不依赖手势。
- [照片来源、公开使用依据和技术参考](SOURCES.md)
