import {
  PI,
  TAU,
  sin,
  cos,
  xy,
  round,
  deg,
  model,
  range,
  pick,
  group,
  post,
  bench,
  box,
  rodY,
  ring,
  sector,
  bore,
  tag,
  brass,
  orange,
  dark,
  bright,
  steel,
  iron,
  paint,
  water,
} from '../lib/solid.js'
import { flow, visual, pool } from '../lib/flow.js'
import { wheel, vanes, cascade } from '../lib/runner.js'

function trough(g, x, y, z, L, w) {
  const p = group(g, x, y, z)
  box(p, iron, 0, -0.073, 0, L, 0.127, w + 0.205)
  for (const i of [-1, 1]) box(p, dark, 0, 0.151, (i * (w + 0.099)) / 2, L, 0.371, 0.101)
  visual(box(p, water, 0, 0.085, 0, L, 0.156, w))
  return p
}
const waterwheel = model(
  [430, 431, 432, 487],
  '水轮',
  '立式水轮与明轮',
  '水流 ⇄ 转动',
  '改变水流进入的位置，比较叶板两侧的受力方向。把动力接到轴端，轮子也可以反过来拨水推进。',
  '上射水轮把水接在高处的斗格里，依靠水的重力转动。下射水轮受轮底水流推动。胸射水轮在轴线附近进水，弧槽帮助斗格留住水。明轮由轴带动，以叶板拨水。流点表示方向，轮速由播放器控制。',
  [
    pick('工作方式', ['上射进水', '下射进水', '胸射进水', '明轮推进']),
    range('叶板数量', 10, 22, 1, 16, ' 片'),
    range('轮宽', 0.669, 1.422, 0.003, 1.038),
  ],
  (g, [k, n, w]) => {
    const R = 1.947,
      h = -2.568
    bench(g, h, 7.734, 3.747)
    pool(g, 0, -1.474, 0, 7.41, 2.206, 0.997)
    post(g, 0, 0, h, -1.464, w / 2 + 0.278)
    const p = group(g)
    for (const i of [-1, 1])
      wheel(p, k === 1 || k === 3 ? 1.585 : R, 6, i * (w / 2 + 0.064), 0.096, steel, 0.121)
    ring(p, dark, 0, 0, 0, 0.277, bore, w + 0.242)
    if (k === 0) ring(p, iron, 0, 0, 0, 1.427, 1.364, w)
    const blades = vanes(p, 1.408, R, n, k === 0 ? -0.269 : 0, 0, w, k === 3 ? iron : orange, 0.085)
    const flows = []
    if (k === 0) {
      trough(g, -1.41, 2.228, 0, 3.775, w)
      box(g, paint, -3.094, (2.192 + h) / 2, 0, 0.329, 2.192 - h, 0.879)
      flows.push(
        flow(
          g,
          [
            [-3.293, 2.361, 0],
            [0.323, 2.361, 0],
            [0.982, 1.758, 0],
            [1.634, 0.006, 0],
            [1.652, -0.933, 0],
            [2.221, -1.486, 0],
          ],
          { count: 22, fill: 0.093 }
        )
      )
    } else if (k === 2) {
      trough(g, 2.855, -0.028, 0, 1.565, w)
      box(g, paint, 3.225, h / 2, 0, 0.253, -h, 0.718)
      sector(g, iron, 0, 0, 0, R + 0.173, R + 0.067, -PI / 2, 0, w + 0.297, 0.017)
      flows.push(
        flow(
          g,
          [
            [3.545, 0.092, 0],
            [2.139, 0.092, 0],
            [1.749, -0.606, 0],
            [1.013, -1.39, 0],
            [-0.249, -1.722, 0],
          ],
          { count: 17, fill: 0.112 }
        )
      )
    }
    const sign = k === 0 || k === 3 ? -1 : 1
    for (const z of [-0.346, 0.545])
      flows.push(
        flow(
          g,
          [
            [-3.605 * sign, -1.494, z],
            [0, -1.511, z],
            [sign * 3.605, -1.478, z],
          ],
          { count: 14, r: 0.054 }
        )
      )
    return {
      move(t) {
        p.rotation.z = sign * t
        for (const f of flows) f(2 * t)
      },
      labels: [tag('叶板', blades.children[1], 1.677, 0, w / 2, -1), tag('轮轴', p, 0, 0, w / 2 + 0.353)],
      metric: '相邻叶板夹角 ' + round(360 / n, 1) + '°',
    }
  },
  {
    aliases: { 430: '上射水轮', 431: '下射水轮', 432: '胸射水轮', 487: '船用明轮' },
    presets: { 431: [1, 16, 1.038], 432: [2, 18, 1.179], 487: [3, 12, 1.269] },
    keywords: '水车 桨轮 船舶 推进',
  }
)

const horizontal = model(
  433,
  '水轮',
  '卧式冲击水轮',
  '斜向水流 → 立轴旋转',
  '水从斜槽落到水平轮盘的一侧，推着弯曲叶片绕竖直轴旋转。落水从叶片之间排走。',
  '从俯视方向观察冲击位置和叶片弯曲方向。改变叶片数或曲率，比较水流在轮上遇到叶片的间隔。',
  [range('叶片数', 8, 18, 1, 12, ' 片'), range('叶片弯角', 10, 43, 1, 31, '°')],
  (g, [n, v]) => {
    const h = -1.914
    bench(g, h, 6.732, 4.921)
    pool(g, 0, h + 0.566, 0, 6.446, 4.557, 0.469)
    const p = group(g, 0, -0.451, 0)
    p.rotation.x = -PI / 2
    rodY(g, bright, 0, 0.255, 0, 0.113, 4.313)
    ring(p, orange, 0, 0, 0, 0.454, 0.127, 0.799)
    vanes(p, 0.418, 2.128, n, -v * deg, 0, 0.518, steel, 0.081)
    ring(p, brass, 0, 0, 0.292, 0.54, 0.127, 0.089)
    const chute = trough(g, 2.595, 1.626, 1.107, 2.087, 0.686)
    chute.rotation.z = 0.639
    box(g, paint, 3.099, 0.135, 1.107, 0.248, 4.085, 0.681)
    const jet = flow(
      g,
      [
        [3.355, 2.348, 1.107],
        [1.77, 1.179, 1.107],
        [1.169, -0.284, 1.107],
        [0.518, -1.376, 1.351],
      ],
      { count: 19, r: 0.065, fill: 0.121 }
    )
    return {
      move(t) {
        p.rotation.z = -t
        jet(4 * t)
      },
      labels: [tag('立轴', g, 0, 1.748, 0.131, -1), tag('引水槽', chute, 0, 0.174, 0.433)],
    }
  }
)

const radial = model(
  [434, 435],
  '水轮',
  '径流式水轮机',
  '径向导流 → 转轮旋转',
  '一圈导叶固定，另一圈随轴转动。水从内向外流叫外流式，从外向内流叫内流式。',
  '先看橙色转轮在哪里，再沿蓝色流点观察水的路径。外流式把固定导叶放在中心，内流式在外围整流、中心排水。这里把静止件和旋转件在轴向稍微错开，便于看清支承。',
  [
    pick('过流方向', ['中心向外', '外缘向内']),
    range('导叶数量', 7, 16, 1, 12, ' 片'),
    range('转轮叶片数', 10, 24, 1, 18, ' 片'),
  ],
  (g, [inward, n, m]) => {
    const h = -2.513
    bench(g, h, 5.639, 3.416)
    post(g, 0, 0, h, -1.193, 1.044)
    const fixed = group(g),
      p = group(g)
    const inner = inward ? p : fixed,
      outer = inward ? fixed : p
    vanes(inner, 0.511, 1.298, inward ? m : n, -0.445, 0, 0.572, inward ? orange : steel, 0.06)
    vanes(outer, 1.354, 2.067, inward ? n : m, 0.301, 0, 0.574, inward ? steel : orange, 0.064)
    ring(inner, inward ? brass : iron, 0, 0, 0, 0.53, bore, 0.741)
    ring(outer, inward ? iron : orange, 0, 0, 0.055, 2.17, 2.051, 0.74)
    ring(inner, dark, 0, 0, -0.294, 1.311, 1.229, 0.077)
    if (inward) {
      for (const i of [-1, 1]) box(g, dark, 0.932 * i, h + 0.344, 0, 0.268, 0.688, 0.647)
    } else {
      wheel(p, 2.156, 5, 0.521, 0.1, orange, 0.127)
      ring(p, brass, 0, 0, 0.67, 0.267, bore, 0.376)
    }
    const streams = Array.from({ length: 5 }, (_, i) =>
      flow(
        g,
        u => {
          const t = inward ? 1 - u : u
          return [...xy(0, 0, 0.62 + 1.426 * t, (i * TAU) / 5 - 0.5 * sin(PI * t)), 0.346]
        },
        { count: 5, r: 0.043 }
      )
    )
    return {
      move(t) {
        p.rotation.z = -t
        for (const f of streams) f(t * 3)
      },
      labels: [
        tag('转轮', p, inward ? 1.07 : 1.73, 0, 0.354),
        tag('导叶', fixed, inward ? -1.67 : -0.847, 0.277, 0.355, -1),
      ],
    }
  },
  {
    aliases: { 434: '富尔内龙外流水轮机', 435: '沃伦内流水轮机' },
    presets: { 435: [1, 12, 18] },
    keywords: '径流 涡轮 水轮机',
  }
)

const axial = model(
  436,
  '水轮',
  '轴流式水轮机',
  '轴向过流 → 立轴旋转',
  '水先通过静止导叶，接着推动下排转轮。两层叶片的倾斜方向不同，水流沿轴线排出。',
  '从侧面看，两排叶片之间留有轴向间隔。导叶改变来流方向，下面的转轮与立轴连成一体。切换到俯视角，比较两排叶片的数量。',
  [
    range('导叶数', 6, 12, 1, 9, ' 片'),
    range('叶片数差', 1, 8, 1, 4, ' 片'),
    range('叶片扭角', 7, 19, 1, 15, '°'),
  ],
  (g, [n, d, v]) => {
    const h = -2.329
    bench(g, h, 5.152, 4.048)
    const G = group(g)
    G.rotation.x = -PI / 2
    rodY(g, bright, 0, -0.144, 0, 0.147, 4.36)
    rodY(g, iron, 0, h + 0.338, 0, 0.517, 0.676)
    const guides = cascade(G, 0.528, 1.642, n, 0.227, 0.539, 0.856, steel)
    ring(G, iron, 0, 0, 0.534, 0.554, 0.17, 0.982)
    ring(G, dark, 0, 0, 0.529, 1.783, 1.621, 0.946)
    const p = group(G)
    cascade(p, 0.485, 1.609, n + d, -v * deg, -0.529, 0.849, orange)
    ring(p, brass, 0, 0, -0.524, 0.521, 0.163, 0.939)
    ring(p, iron, 0, 0, -1, 1.63, 1.504, 0.105)
    for (const i of [-1, 1]) box(g, dark, i * 1.762, (h + 0.083) / 2, 0, 0.179, 0.083 - h, 0.26)
    const jets = Array.from({ length: 6 }, (_, i) =>
      flow(G, u => [...xy(0, 0, 1.149, (i * PI) / 3 + 0.234 * cos(u * TAU)), 1.718 - u * 3.37], {
        count: 8,
        r: 0.056,
      })
    )
    return {
      move(t) {
        p.rotation.z = t
        for (const f of jets) f(2 * t)
      },
      labels: [tag('固定导叶', guides, -0.999, 0, 0.545, -1), tag('转轮', p, 1.039, 0, -0.448, 1, 1)],
      metric: '转轮共 ' + (n + d) + ' 片叶片',
    }
  },
  { aliases: { 436: '容瓦尔轴流水轮机' } }
)
export default [waterwheel, horizontal, radial, axial]
