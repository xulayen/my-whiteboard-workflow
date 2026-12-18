# 白板视频工作台

把 `whiteboard-teacher-video` 的分镜、口播、配音、质检、单页修复和渲染串成一个本地 Web 界面。

## 启动

在 PowerShell 中运行：

```powershell
powershell -ExecutionPolicy Bypass -File .\studio\008-whiteboard-tearch\dashboard\start-dashboard.ps1
```

或直接运行：

```powershell
python .\studio\008-whiteboard-tearch\dashboard\server.py
```

然后打开 <http://127.0.0.1:8765>。

## 功能

- 粘贴一段文案，一键创建可编辑的分镜项目初稿。
- 自动生成 `storyboard.json`、`script.js` 和 `pages/pNN.js`。
- 支持横屏与竖屏初稿布局，以及五种内置画面风格。
- 自动发现 `studio/008-whiteboard-tearch` 下的项目。
- 查看并编辑 `storyboard.json`。
- 编辑 `script.js` 口播和 cue。
- 查看每页质检拼图，编辑 `pages/pNN.js` 并只检查当前页。
- 运行配音、完整质检、快速粗片和正式渲染。
- 实时显示后台日志和阶段进度。
- 在线播放、下载生成的视频。

服务只监听 `127.0.0.1`。文件编辑被限制在项目的分镜、口播和页面代码，不接受任意命令或任意路径。
