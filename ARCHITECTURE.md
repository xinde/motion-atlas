# 参数化机构图鉴的代码组织

## 从图号到画面

```text
models/*.js ── scripts/catalog.mjs ── catalog.js
                       └───────────── CATALOG.md

index.html + main.js
  ├── lib/routes.js 读取索引，解析链接、检索与预设
  ├── ui/ 组织目录、参数输入、播放和标注
  ├── lib/catalog.js 按需加载选中的 models/<name>.js 及其共享依赖
  └── viewer.js 建立 Three.js 场景，运行当前装配
```

| 内容 | 所在位置 | 加载时机 |
| --- | --- | --- |
| 可检索的标题、别名、分类、图号、运动类型与模块路径 | `catalog.js` | 页面启动 |
| 播放、手动控制、参数表单、收藏与图库 | `ui/`、`main.js` | 页面启动 |
| 相机、光照、渲染器、轨道控制和标签投影 | `viewer.js`、`ui/annotations.js` | 与首个机构并行加载 |
| 中英文简述、原理、控件、装配、运动方程 | `models/*.js` | 选择对应机构时 |
| 分类、运动、零件、读数和界面术语 | `locales/en/*.json` | 页面启动 |
| 共用装配，如飞轮、泵入口和凸轮升降组件 | `lib/assemblies/` | 首次打开依赖该装配的机构时 |
| 共享材质和运动学 | `lib/materials.js`、`lib/motion.js` | 所选机构或零件依赖时 |
| 公用几何与计算 | `parts.js`、`lib/` | 由当前模型依赖决定 |
| 每个条目一张 WebP 预览图 | `public/thumb/` | 卡片接近可见区域时 |
| 构建工具、碰撞采样、自动化测试 | `scripts/`、`test.mjs` | 仅本地开发 |

## 懒加载和交互

1. 浏览器先解析网址并定位目录行。目录只依赖精简索引，筛选时无需解析所有几何函数。预览图由 `IntersectionObserver` 分配 URL。
2. `lib/catalog.js` 用 Vite 的 `import.meta.glob` 为每个机构生成独立的加载函数。路由根据索引里的文件名选择入口，校验条目键后调用 `build`。多个图号可以复用同一模块。机构之间不互相导入。
3. 每次选中模型都会增加请求序号。旧请求即使更晚完成也无法覆盖新选择。调参期间把同一帧内的多次变化合并，重新装配后保留视角和累计相位。
4. 全站只创建一个渲染器。切换装配时移除旧对象、释放几何缓冲并复用公共材质。用多姿态采样预估运动包络，让相机取景随视角改变，避免播放时反复放大缩小。
5. 暂停后只在视角、尺寸、相位或参数改变时请求绘制。页面隐藏、打开对话框时不推进运动。轨迹和可变绳索直接更新已有顶点缓冲。

### 公共逻辑与缓存

[曲柄滑块](models/slider-crank.js)和[苏格兰轭](models/scotch-yoke.js)共用 [`balancedWheel`](lib/assemblies/flywheel.js)。滑座 `carriage` 只在曲柄滑块中使用，留在该文件内。抽取公共代码时，优先复用 `parts.js`、`lib/solid.js` 的基础几何，以及 [齿轮](lib/gears.js)、[连杆](lib/linkage.js)、[凸轮](lib/cam.js) 等已有函数。多个机构复用的完整装配放在 `lib/assemblies/`，通用相位计算放在 `lib/motion.js`。

`vite.config.js` 将 `lib/model.js` 的公共接口单独打包。查看器从入口接收标注和读数的翻译函数。这样模型和查看器都无需反向依赖包含全部动态文件名的应用入口，单个机构变化时其他机构可以复用缓存。`scripts/release.mjs` 读取实际构建清单，检查每个入口是否能独立加载、是否间接依赖其他模型，以及离线下载需要的共享依赖是否齐全。

## 语言切换与双语搜索

`ui/language.js` 读取本机的 `atlas-language` 偏好，默认值 `system` 跟随浏览器语言。中文语言环境使用简体中文，其他语言环境使用英文。手动指定 `zh-CN` 或 `en` 后，浏览器语言变化不会覆盖选择。页面监听同一站点其他标签页的设置变化。分享链接只保存模型、参数和相机状态。

中英文标题、别名、检索词和说明均保留在机构定义中。`lib/i18n.js` 负责界面、名称、运动类型、零件标注和读数的翻译。读数模板用 `#` 表示由模型计算的数值，保留顺序、符号和精度。切换语言时，界面更新文本、表单和标签，继续使用同一个三维场景、相机与累计相位。

`lib/routes.js` 在索引中合并两种语言的标题、别名、关键词与运动类型。两种界面可用同一组词检索，输入图号或精确的变体名可定位到对应预设。构建时从各个机构提取短标题、别名与检索词，长说明保留在独立模块中。目录筛选只使用索引，不下载原理说明。

## 四维筛选

每个机构在自己的源码中声明筛选条件。[曲柄滑块](models/slider-crank.js)和[凸轮直动顶杆](models/cam-and-follower.js)可以同时出现在“旋转 → 直线、往复驱动、发动机”的结果中。四个维度都要能独立回答一个问题。

| 维度 | 字段 | 标注原则 |
| --- | --- | --- |
| 机构类型 | `cat` 和可选的 `facets.also` | 主分类保持稳定。复合机构可以补充另一种核心原理，普通紧固件和支架不单独算一种机构 |
| 运动转换 | `facets.motion` | 根据输入、输出和关键运动形式归类，确有多种转换时可多选 |
| 功能用途 | `facets.purpose` | 描述减速、换向、增力、分度等实际功能 |
| 应用场景 | `facets.scene` | 列出典型应用领域，包括现代用途。历史图号和出处仍以原著为准 |

类型取自 [categories.json](locales/en/categories.json)，其他三组取自 [filters.json](locales/en/filters.json)。用中文键写数组，新标签需在词表中补全英文。构建检查标签是否缺失、重复或超出词表。筛选只读取生成的索引，结果按机构键去重。

[筛选逻辑](lib/facets.js)在同组内取并集、跨组取交集。每个选项的数字以搜索、收藏或可离线范围及其他三组为条件，排除当前组以便继续多选。[筛选面板](ui/filters.js)负责呈现，切换语言保留勾选状态。点击标签可逐项移除。“清空筛选”保留搜索词及排序。按下方向键可从筛选入口进入选项，按 Esc 先收起选项，再按一次关闭目录。

## 安装、缓存与版本切换

中文和英文安装清单分别位于 `public/manifest.webmanifest` 与 `public/manifest.en.webmanifest`，两者使用相同的应用标识。应用标识、启动路径、作用域、图标、快捷方式和 Service Worker 都使用相对路径，支持 GitHub Pages 的 `/motion-atlas/` 子目录。开发模式保持普通网页行为，避免缓存干扰热更新。

| 文件 | 职责 |
| --- | --- |
| `pwa/client.js` | 记录浏览器安装事件、提供系统安装指引、显示可离线条目和下载进度、提示版本更新 |
| `scripts/pwa.mjs` | 读取 Vite 构建清单，递归收集每个独立机构的静态依赖，计算文件大小和版本，生成 `docs/sw.js` |
| `pwa/service-worker.js` | 处理项目内资源、按需缓存、断点续传、离线启动和旧版迁移 |
| `scripts/test-pwa.mjs` | 使用独立 Chromium 配置测试子路径、断网、更新、缓存隔离和原图入口 |

**首次使用**时优先加载并绘制三维模型。随后注册 Service Worker，只保存启动页面、样式、查看器、公共代码、默认机构（图 092）、基础图标和默认预览。用户直接进入其他图号时，会补存当前模型的代码及依赖。切换模型和浏览卡片时按需保存资源。只有一个机构的双语模块和共享依赖都存在，才会列入“可离线使用”。

**整库下载**需由用户主动启动。下载器从 Cache Storage 中读取已有文件，支持暂停和重试。构建脚本将尚未纳入启动缓存的模块与缩略图另外分批写入 `docs/offline/`。整库下载最多同时获取两个分包，使用 SHA-256 校验内容，解压并按原始长度拆分后，仍以各自的 URL 写入缓存。已保存的分包内容可跳过，只有零星文件缺失或分包不可用时按文件补取。断网浏览和日常懒加载都不依赖分包。面板显示文件内容的字节数，实际网络传输量会因压缩和 HTTP 缓存而不同。外部原书、安装宣传截图和同域其他项目不进入离线下载。

**缩略图**的网络地址带有从 WebP 实际内容生成的版本参数。目录、底部列表和启动预览共用同一地址。离线清单用文件路径作为缓存键，Service Worker 只识别当前版本的参数。接收单张缩略图和迁移已有图片时核对内容，避免旧版本的 HTTP 缓存与清单记录不一致。图片加载或解码失败时，界面才会切换到占位图。重新联网后，已显示的占位图会按需重试。

**升级**先在单独的缓存里准备新版本。若用户已下载全部内容，新版本会补齐整库。部分下载按条目键（如 `b92`、`m5`）迁移已保存的机构与预览。旧版本按机构族缓存，升级时通过 [历史分组表](scripts/legacy-families.json) 将旧组名展开为当时的条目键。例如旧版的 `cranks` 对应 `b92`、`b93` 和 `b100`。新建机构不需要修改该表。安装过程复用未改变的资源，并确认入口 HTML 和构建脚本一致。失败时保留可用的旧版。新版就绪后由用户选择重启，或等原有窗口关闭。激活时仅清理当前项目路径的旧版本缓存。

**更新提示与恢复**由 `pwa/client.js` 管理。页面在前台时每 15 分钟检查一次，恢复联网或模型加载异常时也会检查。新版准备完毕后显示提示，用户可以暂缓重启。切换前用分享链接的格式保留当前状态。若正在加载新机构，保留其目标链接。模型加载时间超过 10 秒时，保留原请求并提供恢复操作。入口脚本尚未启动时，`index.html` 提供独立的重试入口。

## 原著与图版定位

主参考版本为 Henry T. Brown 的 *Five Hundred and Seven Mechanical Movements*（1903 年第 20 版）。[资料来源](https://xinde.github.io/motion-atlas/?open=sources)列出原著书目信息、扫描本链接、其他参考资料和模型制作说明。

`lib/book.js` 记录扫描本中 57 个图版的起始图号。第一幅图版在 PDF 第 14 页，后续图版与英文说明交替排列。按图号查找对应图版时使用分段表，多幅图会共用一个 PDF 页码。工作原理、变体列表和 `CATALOG.md` 共用该映射。PDF 是外部链接，不随应用启动或离线下载。

## 编号、预设与分享

**图号**来自原书，同一图号仅允许归到一个条目。**条目**是一套参数化装配和一张目录卡片。能通过同一装配表现的视图、阶段与结构变体合并在一起。拓展示例使用独立编号。原有 `#m1` 到 `#m22` 链接全部保留，现代生活首批入口为 E13 到 E22。P001 至 P190 采用 `#p001` 到 `#p190`，不占用原书图号。

- `#b301` 和 `#b300` 指向同一套双轮擒纵装配，进入时分别显示侧面和正面。
- `#b92~1,4.56` 把曲柄半径与连杆长度分别设为 1 和 4.56。
- `@` 后依次保存累计角度、相机方位角、极角、变焦，以及相对模型中心的三轴偏移。只有主动复制视角时生成这部分。尺寸会限制在合法范围，选择项使用从零开始的编号。

`scripts/catalog.mjs` 校验 1 到 507 的覆盖、原图归属、旧链接、参数范围、步长、别名和预设。相同条目中的两个图号至少应在参数、相机视角或初始相位中有一项不同。对照表和网页索引由同一脚本生成。

## 现代生活合集

[现代生活](https://xinde.github.io/motion-atlas/?open=modern)由模型的 `modern: true` 声明加入。仅用于 `refs: []` 且有独立编号的模型。条目仍从原有目录加载，按需导入、预览、收藏、搜索和 PWA 缓存都使用同一份数据。编号 E13 对应 `#m13`，也支持输入 `#e13`。目录里点一次“现代生活”启用，点第二次返回全库。合集筛选和其他维度、收藏、离线范围取交集。

[MODERN.md](MODERN.md)中的 P 系列目录由 `npm run catalog` 从模型说明和实际控件生成。P 编号以正整数存入 `project`，例如 `project: 51` 的路由为 `#p051`，兼容 `#P51`。卡片、缩略图、收藏键、分享和离线分包都沿用同一个稳定键。P 编号与 `legacy` 互斥。专题顺序见 [lib/everyday.js](lib/everyday.js)，0 对应首批精选，1 到 19 依次对应每 10 个 P 编号。可用 [机器人专题](https://xinde.github.io/motion-atlas/?open=modern&topic=9) 直接进入。编号直达时自动清除冲突的专题选择。

新增条目时，先核对[图号索引](CATALOG.md)中的同类结构，再按新机构模板创建。模型若仅改变原理相同的构件尺寸或工况，应合并到现有参数中。

## 经典机构续篇

[经典续篇](CLASSICS.md)采用 `classic` 正整数编号、`classicTopic` 专题号和空的 `refs`。用 `C001` 或 `#c001` 访问本站条目。资料号写入关键词，如 `A708`，并在 `reading` 中给出核对链接。编号和图号相互独立。演变专题将构型切换放在首个 `pick`，共用调参、相位、收藏和分享逻辑。

[平面机构组件](lib/assemblies/diagram.js)接收相位求解器与分层连杆表。每行依次指定孔位字母、层号、材质、槽内销和固定在槽杆上的孔。相同字母共用一根销轴。`fixed` 和 `front` 分别指定背板和前桥支承。轨迹只用于观察，实体槽孔和销轴都参加几何检查。行星轮滚动约束见 [planet-guide.js](lib/assemblies/planet-guide.js)。

运行 `node scripts/classics.mjs` 核对杆长、共轴、滑销行程、轨迹及读数。批量筛选使用 `sequel` 或 `c1-108`，保留原来的 `classics` 脚本别名。示例命令为 `npm run test:fit -- sequel --all --glass --steps=211 --turns=3 --interior=8` 和 `npm run test:joins -- sequel --all --precise --steps=13 --interior=3`。这些是离散位姿检查，不能证明连续行程的制造安全性。

第二批模型 C037 至 C108 按有独立运动约束的装配收录。相同原理的文献变体共用模型。原编号与模型的对应关系由目录生成器检查并写入 [CLASSICS.md](CLASSICS.md)，同一资料编号不能分配给两张卡片。合集可用 `?open=classics&q=C037-C108` 或 `?open=classics&q=A2201-A2299` 定位。查询范围包含两端，不占用 Brown 的图号。

[齿轮组件](lib/assemblies/gear-board.js)、[从动件](lib/assemblies/follower-board.js)、[螺旋传动](lib/assemblies/thread-drive.js)和[剖切缸](lib/assemblies/cutaway.js)由用到的模型静态导入，随对应模型按需加载。新增环轨在 `diagram` 的 `races` 中指定圆心、滑销和可选半弧角。分类索引构建时对反复使用的标签编号，运行时还原原有字段，不改变模型源文件的可读标签。

## 奇巧机构

[奇巧机构](https://xinde.github.io/motion-atlas/?open=curiosities)使用独立的 `Q001` 至 `Q030` 编号。[专题定义](lib/collections.js)给出三个分组，编号为 1 到 3。浏览器只读取索引中的合集和编号。观察方法与资料 URL 留在所选机构的模块里，搜索或打开合集时无需请求原文。

新模型使用 `refs: []` 与正整数 `curiosity`。不同时设置 `modern`、`legacy` 或 `project`。双语 `tryIt` 数组先中文后英文，描述一个可在当前模型上检验的操作。`reading` 数组由 `{ label, url }` 组成，优先列出原始论文、学校演示、发明专利或原型团队资料。`npm run catalog` 生成 [CURIOSITIES.md](CURIOSITIES.md)。

[动态读数](lib/assemblies/instruments.js)通过 `measured(animate, label, value, unit, ...labels)` 绑定到运动组件。`value()` 从当前位姿读取数值。查看器负责翻译和显示，倒放、调参和分享视角都沿用同一时刻的位姿。可选 `viewDirection` 为初始观察方向向量，模型视图和缩略图共用。原有固定读数继续使用 `metric`。

## 模型接口

[models/](models/) 平铺所有机构，文件名使用小写英文和连字符。每个文件默认导出一个 `model({...})` 对象。可参考[曲柄滑块](models/slider-crank.js)、[水轮机](models/radial-flow-turbine.js)和[微差行星减速器](models/planetary-reduction-drive.js)。机构分类由 `cat` 字段决定。

| 参数 | 约定 |
| --- | --- |
| `refs` | 图号数组。首个图号决定稳定的条目键。拓展示例用空数组，并选择唯一的 `legacy`、`project` 或 `curiosity` 编号 |
| `cat`、`title`、`type` | 分类、中文名、运动转换 |
| `desc`、`detail`、`keywords` | 中文简述、原理和可选检索词 |
| `english` | 英文 `title`、`summary`、`detail`，以及需要时的 `aliases` 和 `keywords` |
| `facets` | 见[四维筛选](#四维筛选)，字段值为标签数组 |
| `controls` | `range(名称, 最小值, 最大值, 步长, 默认值, 单位)` 或 `pick(名称, 选项, 默认序号)` |
| `build(root, values)` | 在独立分组中构造装配，返回 `move(t)`、`labels` 和可选的 `metric` |
| `move(t)` | 参数为累计输入相位，单位是弧度，支持负数、倒放和直接跳转 |
| `labels` | 使用 `tag` 将名称、局部坐标和首选引线方向绑定到真实对象 |
| `aliases`、`presets`、`views`、`angles` | 分别按图号设置名称、参数、视角和初始角度。中英文别名使用相同图号 |
| `classic`、`classicTopic` | 经典续篇编号与专题，配合 `tryIt`、`reading` 使用，参见 [C001](models/grashof-inversions.js) |
| `curiosity`、`tryIt`、`reading` | 奇巧机构的编号、双语观察方法和原理资料，参见 [Q010](models/programmed-roller.js) |
| `project`、`modern` | P 系列使用正整数 `project` 及 `modern: true`，参见 [P051](models/rear-derailleur.js) |
| `angle`、`legacy`、`use` | 可选的默认角度、旧链接编号和应用说明 |

### 几何约定

[exhibit.js](lib/assemblies/exhibit.js) 共用支承、销帽、板件和绝对相位驱动函数。`rig` 向每个模型传递弧度 `t` 与往返进度 `(1 - cos(t)) / 2`。[flexible.js](lib/assemblies/flexible.js) 为膜片、折纸和带材复用网格，刷新法线及几何包围体，供相机与碰撞检测使用。[optics.js](lib/assemblies/optics.js) 区分光路标记和镜片实体，[road.js](lib/assemblies/road.js) 统一车轮的局部轴线。

X 向右，Y 向上，Z 指向观察者。角度控件使用有单位的读数，几何计算使用弧度。先调用 `bench` 创建底座，随后按轴向依次放置各级构件。俯仰到下方时查看器自动隐藏底座。

### 装配原则

铰接杆件使用相同的关节坐标和配套孔径。优先用圆交点、接触法线、节圆关系或带长约束求解。保持跨周角度连续，让滑块、导向件和曲柄在参数范围内闭合。液流标记与轨迹应明确区分于实体零件。

[公共材质](lib/materials.js)由多个模型复用，不要直接修改共享对象。对象独占且卸载时需要释放的材质，应设置 `material.userData.owned = true`。使用 [运动学函数](lib/motion.js)计算交点、相位与姿态时，以当前输入角求解，不累加上一帧的误差。原有模块可以继续通过 `lib/solid.js` 导入。

### 控件联动

可通过 `disabled` 给出特定装配下某个参数不可用的原因，通过 `options` 中的选项数函数约束可选档位。默认值与预设都要落在有效的离散步长上。完全制动允许保持静止，脱钩后的自由落体允许暂时分离，相应例外写在对应模型的 `stationaryWhen` 或 `detachedAt` 中。

## 新机构模板

运行 `npm run new:model -- my-mechanism` 会从[偏心销盘模板](templates/mechanism.js)创建一个独立文件，并分配下一个可用的 `#m` 编号。模板位于目录之外，不会出现在正式图鉴中。命令拒绝覆盖同名文件。拓展示例的 `refs` 保持为空，保留命令分配的 `legacy`。用自己的双语内容、筛选标签、参数、装配与运动方程替换示例，再生成索引和缩略图。

## 修改与验证

1. 从 [CATALOG.md](CATALOG.md) 的模块链接打开源码。同一原理的变体追加预设。新增独立机构时，在 `models/` 直接创建文件并默认导出一个对象。已收录原图的首个图号、已有控件顺序和选项序号须保持稳定，以便恢复分享链接。
2. 将新增术语补进 `locales/en/` 对应的共享词表。启动 `npm run dev` 时会自动生成目录。开发期间修改索引字段或增删文件后运行 `npm run catalog`，无需手写注册表或修改加载器。
3. 用下列命令验证几何、参数、连接以及缩略图。测试脚本支持文件名（省略 `.js`）、单个图号、图号段、条目键，兼容历史分组名。缩略图命令需要开发服务器运行。
4. 提交前运行 `npm test`、`npm run build` 和浏览器测试，将生成的索引、缩略图和 `docs/` 一起提交。

```sh
npm run catalog
npm run test:models -- 92 93
npm run test:fit -- slider-crank --all --steps=120
npm run test:geometry
npm run test:fit -- curiosities --all --glass --steps=211 --turns=3 --interior=8
npm run test:joins -- q001-030 --all --precise --steps=19 --turns=2 --interior=3
npm run test:fit -- projects --all --steps=161 --turns=2 --interior=4
npm run test:fit -- p001-010 --all --glass
npm run test:joins -- projects --all --precise --steps=13
npm run test:joins -- slider-crank scotch-yoke --precise --steps=12
npm run thumbnails -- slider-crank scotch-yoke
```

完整测试与构建命令见 [中文说明](README.zh-CN.md) 或 [English README](README.md)。开发服务器的 `?thumb` 接口只在开发模式启用。构建时将相对路径写入 `docs/`，兼容 GitHub Pages 项目子目录。

### 测试检查什么

- [curiosities.mjs](scripts/curiosities.mjs) 检查独立编号、双语读数和运动几何。测试覆盖直线反演、铰轴扭角、双周期滚动、足尖轨迹、接地与母线长度等关系。
- [modern.mjs](scripts/modern.mjs) 验证带长、闭链、气腔方向、传动比等约束。[projects.mjs](scripts/projects.mjs) 核对所有 P 编号、专题和独立实现，并直接测量关节与曲面几何，例如平台支腿长度、三浦折痕、鸭嘴阀唇口及外翻管材料位置。[test-everyday.mjs](scripts/test-everyday.mjs) 检查合集、编号、控件、语言、手机布局和分享链接。
- [pilot.mjs](scripts/pilot.mjs) 快速验收 10 个代表机构和新机构模板，包括接口、参数边界、标签、四维组合、倒放和复位。
- [facets.mjs](scripts/facets.mjs) 逐项校验双语标签、索引和计数。[test-filters.mjs](scripts/test-filters.mjs) 在浏览器中检查多选、清空、键盘、图号直达、收藏、懒加载和手机横竖屏。
- `i18n.mjs` 检查双语目录、图号别名、词表、参数选项、译文中的数字和读数占位符。`test-language.mjs` 用浏览器检查系统语言、跨标签页切换、分享视角、双语检索和小屏布局。
- `verify.mjs` 检查每个原图和旧链接，核对滑块闭环、槽轮分度、齿数比、陀螺轴向和微差减速比等运动学关系。
- `check.mjs` 构造模型并检查顶点、变换矩阵、标注、倒放复位、装配重复和缩略图是否齐全。
- `controls.mjs` 逐项改变控件，对比多个相位下的几何和运动。不同模式下应生效的参数都会被单独检查。
- `continuity.mjs` 从常见相位边界的两侧逼近，检查位置或转角突跳。
- `fit.mjs` 使用开发依赖 `three-mesh-bvh` 采样不同运动体之间的三角面相交。默认排除同一刚体内部、透明材料、可视化标记和共面接触。加 `--glass` 可检查透明零件，加 `--fixed` 可用于人工排查同体搭接，也会报告装配中故意相接的紧固件。
- `joins.mjs` 按装配间隙查找孤立的零件组。默认检查包围盒，`--precise` 增加网格表面距离计算。对可能因相切而漏选的三角面，用同样的间隙阈值复核。默认距离阈值为 0.056 个模型单位。可加 `--turns` 和 `--interior` 检查多圈及控件区间内的位置。
- `test.mjs` 用 Playwright 验证真实浏览器加载、相机操作、分享链接、参数切换、收藏、搜索、手机横竖屏与异步切换顺序。

`--all` 遍历默认值、原图预设、各控件边界和端点组合。`--interior=8` 可在几何相交测试中补充可重复的区间内取值。`--turns=7 --steps=137` 表示在七个输入周期中总共取 137 个相位。加 `--shard=1/4` 可单独运行四份中的第一份。

这些检查面向教学模型。它们能发现采样中的错误，无法替代连续碰撞检测、动力学分析、密封设计和实际制造校验。
