<div align="center">

# 🏛️ 风华宁大 · 宁波大学 1:1 实时 3D 互动校园

**浏览器点开即逛的宁波大学 WebGL 3D 开放世界校园（电脑 · 手机 · 离线 PWA 全适配）**

<p>
  <b>简体中文</b> • <a href="README_EN.md">English</a>
</p>

<p>
  <a href="https://p20230101.github.io/nbu-3d-campus/">
    <img src="https://img.shields.io/badge/🚀%20立即在线%203D%20漫游-点开免下载直玩-c8102e?style=for-the-badge" alt="Live Demo">
  </a>
  <a href="https://p20230101.github.io/nbu-3d-campus/naifrog.html">
    <img src="https://img.shields.io/badge/🐸%20奶蛙家族彩蛋版-在线直玩-16a34a?style=for-the-badge" alt="NaiFrog Edition">
  </a>
  <a href="https://p20230101.github.io/nbu-3d-campus/nbu_gta6_showcase.html">
    <img src="https://img.shields.io/badge/🎬%20导演展示版-在线直玩-2563eb?style=for-the-badge" alt="Director Showcase">
  </a>
</p>

<p>
  <a href="https://github.com/P20230101/nbu-3d-campus/actions/workflows/deploy-pages.yml"><img src="https://github.com/P20230101/nbu-3d-campus/actions/workflows/deploy-pages.yml/badge.svg" alt="Deploy Pages"></a>
  <a href="https://github.com/P20230101/nbu-3d-campus/releases/latest"><img src="https://img.shields.io/github/v/release/P20230101/nbu-3d-campus?color=0d9488" alt="Offline Release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-15803d" alt="MIT License"></a>
  <img src="https://img.shields.io/badge/Three.js-WebGL%20%2B%20PWA-6d28d9" alt="Three.js WebGL + PWA">
</p>

<img src="docs/screenshots/hero_cover.jpg" alt="风华宁大 3D 校园封面" width="92%" />

</div>

---

## ✨ 为什么值得点开逛 3 分钟？

不需要下载几个 GB 的游戏客户端、不需要装任何插件——打开浏览器就能进入 **1:1 实时渲染的宁波大学 3D 开放世界校园**：

- **🏛️ 38 栋全校实景挂牌建筑**：覆盖南门中轴、西区学院（12 栋）、东区与中轴（7 栋）、北区与地铁 2 号线高架站，按真实空间坐标与立面还原。
- **🚪 6 大可推门进入的多层 3D 室内**：真诚图书馆（3 层）、第一餐厅（2 层）、学生宿舍、包玉刚钟楼（2 层）、林杏琴会堂、潘天寿学院（2 层），支持楼内 `1/2/3` 乘电梯切楼层。
- **🌦️ 4 种宁波实时天气与光影**：一键循环切换 **日光 → 黄昏 → 烟雨（真 3D 雨丝 + 雨声）→ 夜景**。
- **🚁 电影级无人机航拍 & 驾车/骑行**：自由飞行或一键开启全校大环线自动巡航（`1x / 2x / 4x / 6x`），靠近跑车或共享单车按 `E` 即可驾驶。
- **🐸 奶蛙家族 3D 角色与原声彩蛋**：内置 8 位 3D 可动奶蛙成员切换与原声彩蛋，以及可逆建筑破坏的火箭筒沙盒整活（按 `R` 一键无损复原）。
- **📱 电脑 + 手机触屏 + 离线 PWA**：HTTPS 网址完整加载一次并「添加到主屏幕」，断网/飞行模式也能像原生 App 一样逛校园。

---

## 📸 实机渲染预览

| 风华宁大 · 日间鸟瞰与校园漫游 | 动态天气光影切换（黄昏 / 烟雨 / 夜景） | 奶蛙家族 · 3D 彩蛋互动版 |
| :---: | :---: | :---: |
| ![风华宁大日景](docs/screenshots/campus_day.png) | ![动态天气光影](docs/screenshots/campus_weather.png) | ![奶蛙家族彩蛋版](docs/screenshots/campus_naifrog.png) |

---

## 🚀 三种打开方式（从 0 门槛到断网本地版）

### 方式 1：点开链接直接玩（最推荐，零下载）
- **风华宁大主站**：https://p20230101.github.io/nbu-3d-campus/
- **奶蛙家族彩蛋版**：https://p20230101.github.io/nbu-3d-campus/naifrog.html
- **导演展示版**：https://p20230101.github.io/nbu-3d-campus/nbu_gta6_showcase.html

### 方式 2：手机装成离线 App（断网也能逛）
1. 用手机浏览器（Safari / Chrome / Edge）打开上方链接并等待 3D 场景加载完毕；
2. 点击浏览器菜单里的 **「添加到主屏幕」**；
3. 以后直接点桌面图标即可离线启动（内置 `sw.js` 离线缓存）。

### 方式 3：电脑本地断网秒开（防 CORS 一键脚本）
> ⚠️ 请不要直接双击 `site/index.html`（浏览器 `file://` 安全策略会拦截 3D `.glb` 模型加载），用下方一键脚本即可：

1. 去 [Releases 页面](https://github.com/P20230101/nbu-3d-campus/releases/latest) 下载 `nbu-3d-campus-v1.0.0-offline.zip`（或 `git clone` 本仓库）；
2. 解压后：
   - **Windows**：双击 **`start_campus.bat`**
   - **macOS / Linux**：终端运行 **`./start_campus.sh`**
   - 浏览器自动打开 `http://127.0.0.1:8765/index.html`（零第三方依赖，仅需系统自带 Python 3）。

---

## 🎮 按键与交互速查

| 功能 | 电脑键盘/鼠标 | 手机触控 |
| :--- | :--- | :--- |
| **鸟瞰全景** | 左键拖动旋转 · 右键平移 · 滚轮缩放 | 单指旋转 · 双指缩放/平移 |
| **校园漫步** | 点顶部「漫步」：`WASD` 移动 · `Shift` 冲刺 · `空格` 跳跃 · 鼠标/方向键转视角 | 点顶部「漫步」切换触屏摇杆 |
| **进楼 / 坐下 / 上车** | 靠近建筑门口、长椅、NPC、跑车或单车按 **`E`** | 点击屏幕下方黑色交互提示条 |
| **室内楼层电梯** | 楼内按 **`1 / 2 / 3`** 切楼层 · **`Esc`** 离开室内 | 点底部「更多 → 室内漫游」直达 |
| **无人机航拍** | 按 **`F`** 进入：`WASD` 飞行 · `Q/E` 升降 · `Shift` 加速 · 点「自动巡航」切 `1x–6x` | 点顶部「无人机 → 自动巡航」 |
| **天气与时间切换** | 按 **`N`** 循环切换：**日光 → 黄昏 → 烟雨 → 夜景** | 点顶部天气图标 |
| **奶蛙家族彩蛋** | 按 **`C`** 切换 8 位 3D 可动奶蛙角色与原声 | 点顶部「奶蛙」按钮 |
| **火箭筒沙盒整活** | 点「导弹」左键发射（带通缉星与可逆坍塌）· 按 **`R`** 一键复原 | 点顶部「导弹」开关 |
| **纯净摄影截屏** | 按 **`H`** 隐藏/恢复全部 HUD 界面 | — |

---

## 🗺️ 全校 4 大分区与 38 栋实景地标

底部主导航一键传送 7 大核心地标：**南门 · 真诚图书馆 · 南天门 · 包玉刚钟楼 · 林杏琴会堂 · 潘天寿学院 · 体育场**，点击右侧 **「更多」** 展开全校分区：

- **西区学院 (12)**：西区全景、思禹建工楼、叶耀珍楼、邵逸夫楼、黄庆苗楼、宗瑞航海楼、梅祖彦楼、竺银康楼、医学部、教师教育学院、人文与传媒、西区学生公寓
- **中轴与东区 (7)**：龙赛理科楼、绣山工程楼、博物馆、安中大楼、李达三外语楼、第一餐厅、阳明学院·甬江楼
- **北区与校门 (4)**：北门大石（风华路 818 号）、东门、包玉刚体育馆、地铁 2 号线高架站
- **可进入室内 (6)**：真诚图书馆 (3F)、第一餐厅 (2F)、学生宿舍、包玉刚钟楼 (2F)、林杏琴会堂、潘天寿学院 (2F)
- **其余实景挂牌建筑**：南门东西门房、包氏教学楼 1/2/3 号楼、曹光彪信息楼/科技楼、商学院教学楼、黄陈月莉楼、老行政楼、周亦卿综合楼、田径场、风雨球场。

---

## 🏗️ 技术架构（纯静态零后端 · 离线优先）

```mermaid
flowchart LR
    GIS["OSM 地理坐标 + 实景立面参考"] --> GLB["Blender 建模 & Meshopt 压缩<br/>(nbu_campus_web.glb · 18.9 MB)"]
    GLB --> WEB["Three.js WebGL 实时引擎<br/>(4 天气着色器 · 6 室内场景 · 物理/载具)"]
    WEB --> PWA["Service Worker (sw.js) + Manifest<br/>手机/桌面离线 PWA 缓存"]
    PWA --> HOST["GitHub Pages 免费在线直玩<br/>或 run_local.py 本机断网秒开"]
```

---

## 📜 开源协议与说明

- 本项目为宁波大学师生与 3D WebGL 爱好者的互动数字校园展示作品，采用 **MIT 协议**开源（见 [LICENSE](LICENSE)）。
- 欢迎通过 [Issues](https://github.com/P20230101/nbu-3d-campus/issues) 反馈地标细节建议或新玩法点子！
