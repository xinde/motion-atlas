[English](README.md) · **简体中文**

# 机械图鉴 · Mechanism Atlas

[打开三维图鉴](https://xinde.github.io/motion-atlas/) · [按原图编号查找](CATALOG.md) · [代码结构](ARCHITECTURE.md)

用 Three.js 观察机械运动的中英双语互动网站。主要参考 Henry T. Brown 的原著 [*Five Hundred and Seven Mechanical Movements*](https://commons.wikimedia.org/wiki/File:Five_hundred_and_seven_mechanical_movements_%28IA_fivehundredseven01brow%29.pdf)（1903 年第 20 版，纽约，Brown & Seward）。507 个图号归入 **330 项机构**。另有 4 个早期拓展示例、200 个现代生活实例、30 个奇巧机构和 108 个经典续篇机构，图鉴中共 **672 项**。

机械图鉴是一个教学项目。我们**独立制作**了三维模型、运动演示和中英文说明。[查看资料来源](https://xinde.github.io/motion-atlas/?open=sources)

同一机构有多张图时，目录只放一张卡片。不同图号可以对应不同装配、参数、视角或驱动相位。卡片上的 `+3` 表示还有三幅关联原图。原书编号与模型的逐项对应关系见 [CATALOG.md](CATALOG.md)。

[![曲柄滑块示例，可调整曲柄半径和连杆长度](media/overview.png)](https://xinde.github.io/motion-atlas/#b92)

## 经典机构续篇

[打开 108 个模型](https://xinde.github.io/motion-atlas/?open=classics) · [实验与资料索引](CLASSICS.md) · [机构演变](https://xinde.github.io/motion-atlas/?open=classics&topic=1)

[打开第二批 C037–C108](https://xinde.github.io/motion-atlas/?open=classics&q=C037-C108)，新增 72 个模型，关联 81 个新的原资料编号。可以从[行星短时反转](https://xinde.github.io/motion-atlas/#c075)、[浮轴菱形螺旋压力机](https://xinde.github.io/motion-atlas/#c091)或[先导顶开式单向阀](https://xinde.github.io/motion-atlas/#c106)开始。支持搜索 `A2201–A2299` 这样的资料编号区间。[原资料编号索引](CLASSICS.md#原资料编号索引--source-number-index)列出两批合计 118 个编号。

在 [C001](https://xinde.github.io/motion-atlas/#c001) 暂停后更换固定杆，看看哪些杆还能整周转动。打开 [C002](https://xinde.github.io/motion-atlas/#c002)，保持相位切换三套不同的四杆，描针始终落在同一条曲线上。把 [C035](https://xinde.github.io/motion-atlas/#c035) 转到俯视角，可以看清直角弯杆如何在两个盘里滑动。

续篇主要参考阿尔托博列夫斯基《现代机械装置中的机构》。在“全部机构”中输入 `A708` 可按资料编号查找，输入 `C006` 可按本站编号查找。相关构型合并在同一卡片内。每项均独立建模，配有参数、实时读数及“工作原理”下的观察实验。限定行程、规定运动和近似停歇等简化见模型说明。

## 奇巧机构

[打开 30 个模型](https://xinde.github.io/motion-atlas/?open=curiosities) · [实验与资料索引](CURIOSITIES.md)

每个模型的参数区都有实时读数。点“工作原理”查看“动手试试”和对应的论文、专利或原型资料。在手机上，点“全部机构”再选“奇巧机构”，也可以直接搜索 `Q010` 等编号。

| 专题 | 可以试试 |
| --- | --- |
| [几何与运动](https://xinde.github.io/motion-atlas/?open=curiosities&topic=1) | 让[方轮](https://xinde.github.io/motion-atlas/#q001)滚过波谷，看看轮轴是否起伏。改变[轨迹编码滚动体](https://xinde.github.io/motion-atlas/#q010)的路线波幅，看它如何改变外形。 |
| [特殊传动与驱动](https://xinde.github.io/motion-atlas/?open=curiosities&topic=2) | 放大[双链咬合刚性推杆](https://xinde.github.io/motion-atlas/#q017)的咬合入口，再量一量[绞绳驱动器](https://xinde.github.io/motion-atlas/#q019)在不同圈数下的缩短量。 |
| [机器人与材料](https://xinde.github.io/motion-atlas/?open=curiosities&topic=3) | 改变[火星车摇臂转向架](https://xinde.github.io/motion-atlas/#q022)两侧的地形，或在[曲折痕壳铰链](https://xinde.github.io/motion-atlas/#q030)翻转到一半时观察弯曲集中的区域。 |

各模型独立制作。说明中标明了给定的动作和简化的几何关系。下载后可离线操作，查阅外部资料需要联网。

## 现代生活里的机械结构

[打开 200 个互动模型](https://xinde.github.io/motion-atlas/?open=modern) · [中英文专题索引与模型直达链接](MODERN.md)

在“全部机构”中点“现代生活”，从 20 个专题中选择一组，再按机构类型、运动转换、功能用途和应用场景筛选。专题可以和收藏、离线范围组合。搜索 `P013` 可打开多色笔，`E13` 打开镜头光圈，`013` 仍对应原书第 13 图。

第一次看可以从[机器人](https://xinde.github.io/motion-atlas/?open=modern&topic=9)、[汽车底盘](https://xinde.github.io/motion-atlas/?open=modern&topic=7)或[生活材料与可展结构](https://xinde.github.io/motion-atlas/?open=modern&topic=19)开始。拖动时间轴停在任意位置，旋转视角看零件如何接合。

| 现代生活实例 | 建议操作 |
| --- | --- |
| [P003 车库分节提升门](https://xinde.github.io/motion-atlas/#p003) | 侧看门板越过弯轨时，相邻铰轴如何保持间距。 |
| [P051 自行车后拨链器](https://xinde.github.io/motion-atlas/#p051) | 改变档位，比较链条横移与导轮架摆角。 |
| [P082 六支腿并联平台](https://xinde.github.io/motion-atlas/#p082) | 增大俯仰角，观察哪几条支腿同时缩短。 |
| [P120 纸箱底部折页机](https://xinde.github.io/motion-atlas/#p120) | 转到下方，慢拖进度条，看四片底襟的折入顺序。 |
| [P183 三浦折叠遮阳板](https://xinde.github.io/motion-atlas/#p183) | 俯看面片沿两个方向同时收拢。 |
| [P190 卷管式充气伸展臂](https://xinde.github.io/motion-atlas/#p190) | 跟踪橙色环带，观察它翻过端部后如何停下。 |
| [E13 镜头虹膜光圈](https://xinde.github.io/motion-atlas/#m13) | 切到正面，比较不同叶片数形成的光孔。 |
| [E14 雨伞滑套撑骨](https://xinde.github.io/motion-atlas/#m14) | 俯视展开，观察共用滑套如何驱动每根撑杆。 |
| [E15 按动笔交替锁止](https://xinde.github.io/motion-atlas/#m15) | 对比 0°、180° 和 360° 的笔尖位置。 |
| [E16 动圈扬声器](https://xinde.github.io/motion-atlas/#m16) | 侧看振膜、音圈与弹性悬挂的位移。 |
| [E17 浮动钳盘式制动器](https://xinde.github.io/motion-atlas/#m17) | 俯视内片和外片先后靠近的过程。 |
| [E18 空调涡旋压缩机](https://xinde.github.io/motion-atlas/#m18) | 跟踪青色气腔标记，看它向中心移动。 |
| [E19 摆线针轮减速器](https://xinde.github.io/motion-atlas/#m19) | 选 11 针，比较输入一圈和输出反转 36°。 |
| [E20 CoreXY 打印平台](https://xinde.github.io/motion-atlas/#m20) | 切换横移、纵移、椭圆和八字轨迹。 |
| [E21 Delta 分拣机器人](https://xinde.github.io/motion-atlas/#m21) | 侧看吸盘在两个工位间如何保持水平。 |
| [E22 麦克纳姆轮底盘](https://xinde.github.io/motion-atlas/#m22) | 选斜行，找出停转的那对轮毂。 |

这些教学模型为观察方便做了剖切、间隙放大和运动简化。[专题索引](MODERN.md)列出了每个实例的观察重点和实际可调参数。

## 选择语言

顶部语言菜单提供“跟随系统”（默认）、“简体中文”和“English”三个选项。跟随系统时，浏览器语言为中文就显示简体中文，其他语言则显示英语。应用会在本机记住手动选择。切换语言会保留当前机构、参数和观察视角，离线也能切换。搜索支持中英文机构名称。

## 先试一个问题

打开[曲柄滑块](https://xinde.github.io/motion-atlas/#b92)，暂停播放，切到正面。把相位从 0° 拖到 180°，滑块就从一个行程端点到达另一个端点。把曲柄半径设成 1，往复行程会变成 2。保持半径不变，再加长连杆，看看两个端点如何一起平移。

| 想观察的现象 | 演示 | 可以尝试的操作 |
| --- | --- | --- |
| 圆周运动变成直线往复 | [苏格兰轭](https://xinde.github.io/motion-atlas/#b93) | 切换滚销和衬块，观察长槽中的相对运动 |
| 同样转一圈，为什么只走一格 | [槽轮](https://xinde.github.io/motion-atlas/#b68) | 改变槽数，逐帧看拨销进入和退出 |
| 两轴在空间交错 | [蜗杆与蜗轮](https://xinde.github.io/motion-atlas/#b31) | 对比单头和双头蜗杆，转到侧面检查啮合 |
| 一根轴为什么能保持方向 | [三环陀螺仪](https://xinde.github.io/motion-atlas/#b356) | 改变转轴偏角，沿不同方向观察三层环架 |
| 水从哪里进入转轮 | [立式水轮](https://xinde.github.io/motion-atlas/#b430) | 在上射、下射、胸射和明轮之间切换 |
| 齿数仅差一齿会发生什么 | [弗格森机械悖论](https://xinde.github.io/motion-atlas/#b504) | 增大轴向间距，比较三个标记的方向 |
| 25,000 圈如何换来一圈 | [微差行星减速器](https://xinde.github.io/motion-atlas/#b507) | 把 E 从 61 齿改到 60 或 62 齿，观察速比和转向 |

## 组合筛选

[打开全部机构](https://xinde.github.io/motion-atlas/?open=library)或按 `/`，可以按**机构类型、运动转换、功能用途、应用场景**筛选。手机上选好条件后，点底部的“查看”按钮返回结果列表。

试着在机构类型里同时勾选“连杆”和“凸轮”，再选择“旋转 → 直线”“往复驱动”和“发动机”。对比[曲柄滑块](https://xinde.github.io/motion-atlas/#b92)和[凸轮直动顶杆](https://xinde.github.io/motion-atlas/#b85)，观察两种结构如何产生相同形式的输出运动。

同组条件满足任一项即可，不同组的条件需同时满足。选项旁的数量会计入搜索词、收藏或离线范围以及其他组的条件。点击已选标签可单独移除，也可点“清空筛选”重置四组条件。应用场景举例说明机构原理的典型用途，包含现代应用。

## 操作

- 点击“全部机构”或按 `/` 搜索名称、用途、图号或运动转换，例如 `092`、`曲柄滑块`、`slider-crank`、`rotary to linear` 或 `旋转变直线`。点图号旁的 `+` 或“工作原理”可以切换原图及相关装配。
- 在模型上拖动旋转，滚轮缩放，右键拖动平移。双击某个零件可将它移到画面中间并放大。触屏上单指旋转，双指捏合缩放或平移。
- 立方体菜单提供立体、正面、背面、两侧、俯视和仰视。转到下方时自动隐藏底座。点击取景框复位，点击标签图标切换零件标注。
- 拖动进度条会暂停播放。方向键每次调 1°，按住 Shift 每次调 10°。空格播放或暂停。可反转方向，也可选择 0.25 到 2 倍速度。部分从动件需要多个输入周期才能回到原位。
- “调节参数”支持滑杆、直接输入数值、选择装配。输入值会按有效范围和步长调整。重置恢复所选原图的预设。未注明长度单位时使用模型单位。
- “复制视角”会生成带参数、累计相位、相机朝向、缩放和平移的链接。打开该链接会暂停在分享的位置。收藏保存在当前浏览器中。
- 首版 `#m1` 至 `#m12` 链接仍可使用。原图直达链接使用 `#b1` 至 `#b507`，也接受带前导零的编号。

## 安装与离线浏览

[打开安装与离线](https://xinde.github.io/motion-atlas/?open=offline) · [查看收藏](https://xinde.github.io/motion-atlas/?open=saved)

- 在电脑或 Android 手机上，点顶部下载图标。浏览器提供安装弹窗时，点“安装”并确认。如果面板只显示提示，请在浏览器菜单里选择安装。[Chrome 安装说明](https://support.google.com/chrome/answer/9658361)
- 在 iPhone 上，用 Safari 打开图鉴，点“共享” → “添加到主屏幕”。如有“作为网页 App 打开”，开启后点“添加”。[Apple 安装说明](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/ios)
- 在 Mac 的 Safari 中，可以通过“文件” → “添加到程序坞”安装。[Apple 网页 App 说明](https://support.apple.com/zh-cn/104996)

**初次打开请保持联网。** 应用会自动缓存浏览过的机构及其依赖，其他机构在选中时加载。如果准备在无网络环境中使用，建议在安装后的应用内打开“安装与离线”，点“下载全部”，等到显示“已全部下载”。面板会显示文件大小和下载进度。断网后仍能搜索图鉴、转动模型、调节参数、切换语言和查看原理。原著扫描本仍需联网。

下载可暂停，网络中断后可继续补齐缺失文件。图鉴会分批下载、校验并保存资源，日常浏览仍然按需加载。在“全部机构”的筛选菜单中选择“可离线使用”，就能只看本机可打开的模型。清理下载会保留当前机构、启动文件与收藏记录。浏览器或系统清理站点数据后，请重新检查离线状态。

页面顶部出现“新版已就绪”时，可点“更新并重启”，保留当前机构、参数、相位和视角。选择“稍后”可继续浏览，之后从顶部下载图标进入“安装与离线”即可更新。应用会在前台定期检查更新，恢复联网时也会检查。升级时会核对本机缩略图，自动替换与发布版本不符的旧图。

如果模型加载超过 10 秒，可以继续等待、检查更新或重新载入。如果图鉴本身未能启动，点“更新并重试”即可。无需清空收藏或站点数据。

## 加载方式

模型由代码根据尺寸和运动约束生成，无需下载 GLB、OBJ 或 STL。**672 个机构各有一个独立文件**，平铺在 [models/](models/) 目录下。首屏读取搜索索引、查看器、可见缩略图、当前机构及其依赖。打开目录或搜索时不会下载其他机构的建模代码。

例如，[曲柄滑块](models/slider-crank.js)和[苏格兰轭](models/scotch-yoke.js)共用[飞轮组件](lib/assemblies/flywheel.js)，两套机构可分别加载。原著第 93、279 图属于苏格兰轭的两种装配，切换时只需更换预设。

结构分解、参数接口、测试方法见 [ARCHITECTURE.md](ARCHITECTURE.md)。

## 本地开发

使用 Node.js 22.12 或更新版本，以及支持 WebGL 2 的浏览器。克隆仓库、安装依赖后启动 Vite。

```sh
git clone https://github.com/xinde/motion-atlas.git
cd motion-atlas
npm ci
npm run dev
```

| 命令 | 作用 |
| --- | --- |
| `npm run new:model -- my-mechanism` | 根据[可运行的模板](templates/mechanism.js)新建拓展示例，自动分配编号 |
| `npm run test:modern` | 检查新增机构的运动学约束和链接 |
| `npm run test:geometry` | 验证 Q、C 编号、测量读数和装配运动约束 |
| `npm run test:classics` | 用浏览器验证 108 个经典续篇模型、资料编号检索、相位保持和手机交互 |
| `npm run test:curiosities` | 在浏览器里验证奇巧机构、观察实验、资料链接和手机布局 |
| `npm run test:everyday` | 在浏览器中验证现代生活合集、双语说明、手动调节、收藏和手机布局 |
| `npm run test:pilot` | 验证 10 个代表机构和模板的接口、控件、运动与分类 |
| `npm run test:filters` | 用浏览器检查组合筛选、数量、键盘操作、语言切换和手机布局 |
| `npm run catalog` | 检查编号、预设和参数，更新目录索引与图号对照表 |
| `npm test` | 运行静态检查、翻译覆盖检查、链接与运动学测试、装配检查、参数测试、角度连续性和连接检查 |
| `npm run test:fit -- 92 --all --steps=120` | 对指定机构进行运动件表面相交检查 |
| `npm run test:fit -- p001-190 --all --glass --interior=4 --steps=161 --turns=2` | 在端点和区间内取样，检查新增模型两圈内的运动干涉 |
| `npm run test:joins -- --precise --steps=8` | 用网格表面距离检查装配连接 |
| `npm run thumbnails -- --missing` | 在开发服务运行时补齐 WebP 缩略图 |
| `npm run thumbnails -- 92 507` | 重新渲染指定图号对应的卡片 |
| `npm run test:language` | 检查语言识别与切换、双语检索、视角保持及不同屏幕下的布局 |
| `npm run test:browser -- --all` | 在浏览器中检查交互与全部 507 个入口。加上 `--adjust` 可同时检查调参与重置 |
| `npm run build` | 更新目录、构建 `docs/`、生成离线资源清单和 Service Worker，检查发布文件 |
| `npm run test:pwa -- --all` | 在隔离浏览器中测试安装条件、离线启动、507 个原图入口、200 个现代生活实例、30 个奇巧机构、108 个经典续篇模型、续传、升级和清理 |
| `npm run icons` | 从现有矢量标志生成各尺寸的应用图标 |
| `npm run screens` | 截取中英文桌面和手机界面，生成应用安装预览与两份 README 的截图 |
| `npm run preview` | 在本机预览构建结果 |

打开 Vite 输出的地址。生成缩略图或运行浏览器测试时，请保持开发服务运行。

生成预览图、图标和运行浏览器测试需要 Playwright。首次运行前执行 `npx playwright install chromium`，也可用 `CHROME_BIN` 指定本机可执行文件。缩略图、截图和浏览器交互测试脚本默认连接 `http://127.0.0.1:5173/`，可用环境变量 `URL` 改为预览服务或已发布地址。

离线缓存只在正式构建中启用。先执行 `npm run build`，再执行 `npm run test:pwa`。未设置 `URL` 时，PWA 测试会在本机临时启动服务器，在 `/motion-atlas/` 子路径下验证构建结果，无需另外运行开发服务。

GitHub Pages 使用 `main` 分支的 `docs/` 目录。修改参数化模型后应同步更新对应缩略图、索引和构建产物。

### 新增或修改机构

从[图号索引](CATALOG.md)的“模块”列可直达对应源码。每个文件用 `model({...})` 定义图号、中英文说明、参数、预设和运动逻辑。将多个机构共用的装配放在 [lib/assemblies/](lib/assemblies/)。保留首个图号和参数顺序，确保旧的分享链接仍然有效。

运行 `npm run new:model -- my-mechanism`，在生成的独立文件中修改装配和说明。`cat` 填写主分类，`facets.also` 可补充其他类型。按[双语筛选词表](locales/en/filters.json)填写 `facets.motion`、`facets.purpose` 和 `facets.scene`。同一机构的其他视角或装配方案可以在原文件中添加预设。

运行 `npm run catalog` 更新两个索引。开发服务器运行时，用 `npm run thumbnails -- my-mechanism` 生成预览图。提交前请参阅[中文开发规范](ARCHITECTURE.md)或[英文开发指南](CONTRIBUTING.md)。

## 资料来源

图号和机构原理以 Brown 原著为主。本站使用的[扫描本扉页](https://upload.wikimedia.org/wikipedia/commons/0/0e/Five_hundred_and_seven_mechanical_movements_%28IA_fivehundredseven01brow%29.pdf#page=7)标明版次和出版信息。点击图号旁的 PDF 页码可查阅对应图版，英文说明从下一页开始。扫描本由 Internet Archive 数字化，经 Wikimedia Commons 提供，未打包进本站或离线资源。

项目早期也查阅过 507movements.com 的公开资料。两个项目彼此独立。

## 建模假设和适用范围

缩略图由三维模型渲染生成。原图没有给出完整尺寸或约束时，模型会采用教学假设，例如图 125 的中点导向和图 341 的短杆铰点位置。[Three.js 的许可文本](public/three-LICENSE.txt)随站点分发。

本图鉴用于观察运动原理。部分紧固、锁止、支承、柔性件和流体运动采用简化模型。个别历史构想按图示逻辑驱动，运行中的动画并不验证其能量收支。离散位置的几何检查无法证明任意连续姿态均无干涉，也不能替代公差、受力、疲劳或安全校核。
