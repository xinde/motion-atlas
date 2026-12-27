import {
  T,
  PI,
  TAU,
  deg,
  cos,
  sin,
  sqrt,
  acos,
  clamp,
  smooth,
  group,
  bench,
  post,
  pin,
  bore,
  ring,
  disc,
  sector,
  box,
  turned,
  rodX,
  rodY,
  model,
  range,
  round,
  tag,
  iron,
  steel,
  dark,
  bright,
  orange,
  brass,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'

const bayonet = model(
  245,
  '联轴器',
  '卡口接头',
  '轴向推入 → 转动锁定',
  '圆销先沿直槽落下，再进入横槽。锁定后，直接往上拉也不能脱开。',
  '观察橙色套筒和前面的销。进度条依次演示插入、旋转、解锁和拔出。改变横槽角度，可以看到旋转行程随之改变。',
  [range('锁定角', 26, 87, 1, 56, '°'), range('插入深度', 0.719, 1.653, 0.001, 1.211)],
  (g, [a, d]) => {
    const h = -2.418,
      u = a * deg,
      A = -PI / 2
    bench(g, h, 4.531, 3.754)
    const frame = gearbox(g),
      p = group(frame)
    ring(frame, iron, 0, 0, (h - d - 0.153) / 2, 1.069, 0.854, -h - d - 0.153, 0.019)
    ring(frame, dark, 0, 0, h + 0.18, 1.421, 0.728, 0.36)
    sector(frame, iron, 0, 0, -d, 1.069, 0.854, A + u + 0.172, A + TAU - 0.172, 0.307, 0)
    sector(frame, iron, 0, 0, (-d + 0.153) / 2, 1.069, 0.854, A + 0.169, A + TAU - 0.169, d - 0.153, 0)
    ring(p, orange, 0, 0, 1.104, 0.821, 0.652, 2.683, 0.032)
    ring(p, dark, 0, 0, 1.877, 0.899, 0.737, 0.264, 0.016)
    ring(p, iron, 0, 0, 2.433, 0.889, 0.624, 0.111)
    rodY(p, bright, 0, -0.931, 0, 0.119, 0.376)
    rodY(p, brass, 0, -1.176, 0, 0.176, 0.101)
    return {
      move(t) {
        const f = acos(cos(t)) / PI
        p.position.z = 0.418 - (d + 0.418) * smooth(clamp(f / 0.642, 0, 1))
        p.rotation.z = u * smooth(clamp((f - 0.642) / 0.358, 0, 1))
      },
      labels: [tag('锁销', p, 0, -1.24, 0, -1), tag('插管', p, 0.81, 0.1, 1.658)],
      metric: '转动锁定 ' + a + '°',
    }
  },
  { angle: 129, detachedAt: t => acos(cos(t)) / PI < 0.313 }
)

const union = model(
  248,
  '联轴器',
  '管路活接头',
  '旋紧螺母 → 轴向压合',
  '两根管子保持不转，旋动外面的螺母，就能让凸缘向另一根管子靠紧。',
  '从侧面观察螺母的台肩和上管凸缘。螺母沿外螺纹下降，台肩向下压住凸缘。调节螺距可比较相同旋转圈数下的轴向移动量。',
  [range('螺距', 0.193, 0.351, 0.002, 0.279), range('旋入圈数', 1, 3, 1, 2, ' 圈')],
  (g, [p, n]) => {
    bench(g, -2.639, 4.491, 3.317)
    const ax = gearbox(g)
    ring(ax, dark, 0, 0, -2.374, 1.162, 0.413, 0.509)
    ring(ax, steel, 0, 0, -1.746, 0.529, 0.413, 1.559)
    screw(ax, steel, 0, 0, -0.44, 0.62, 0.761, p, 1.946, { h: 0.413 })
    const sleeve = nut(ax, orange, 0, 0, 0, 0.62, 0.761, p, 1.747, {
      outer: 1.179,
      sides: 8,
      phase: (TAU * 0.44) / p,
    })
    ring(sleeve, orange, 0, 0, 0.941, 0.981, 0.556, 0.152, 0.019)
    const pipe = group(ax)
    ring(pipe, steel, 0, 0, 0.706, 0.612, 0.418, 0.302)
    ring(pipe, iron, 0, 0, 1.792, 0.519, 0.419, 2.368)
    return {
      move(t) {
        const q = (1 + cos(t)) * n * 0.5
        sleeve.position.z = pipe.position.z = q * p
        sleeve.rotation.z = q * TAU
      },
      labels: [tag('上管', pipe, 0.48, 0, 2.17), tag('活接螺母', sleeve, 0.549, -0.857, 0, -1)],
      metric: '压合行程 ' + round(p * n, 3),
    }
  },
  { angle: 141 }
)

const socket = model(
  249,
  '联轴器',
  '球面管接头',
  '球面转动 → 多向偏摆',
  '球芯被两侧座圈包住，连接管可以绕同一球心向不同方向倾斜。',
  '调节最大摆角后，从轴向观察管端扫过的圆。壳体前方留出剖口，便于查看球形接触面。接头仅示意几何自由度，不涉及密封性能。',
  [range('倾斜角', 4, 31, 1, 23, '°'), range('球半径', 0.859, 1.189, 0.005, 1.029)],
  (g, [a, R]) => {
    const h = -2.719
    bench(g, h, 4.946, 3.216)
    const core = group(g)
    const points = Array.from({ length: 61 }, (_, j) => {
      const phi = -PI / 2 + 0.329 + ((PI - 0.658) * j) / 60
      return [R * sin(phi), R * cos(phi)]
    })
    const y = R * sin(PI / 2 - 0.329)
    turned(core, orange, 0, 0, 0, points, 0.168, 82).rotation.x = -PI / 2
    ring(core, steel, 0, (2.941 + y) / 2, 0, 0.267, 0.162, 2.951 - y, 0.017).rotation.x = -PI / 2
    ring(core, orange, 0, 2.868, 0, 0.326, 0.19, 0.194).rotation.x = -PI / 2
    const sec = []
    for (const s of [1, -1])
      for (let i = 0; i <= 44; i++) {
        const phi = s * (i / 44 - 0.5) * 1.268
        const r = R + (s === 1 ? 0.022 : 0.184)
        sec.push(new T.Vector2(r * cos(phi), r * sin(phi)))
      }
    sec.push(sec[0])
    const shape = new T.LatheGeometry(sec, 90, 0.622, TAU - 1.244)
    const casing = new T.Mesh(shape, iron)
    casing.castShadow = true
    g.add(casing)
    for (const s of [-1, 1]) {
      rodX(g, dark, s * (R + 0.313), 0, 0, 0.216, 0.432)
      box(g, paint, s * (R + 0.41), h / 2 - 0.076, 0, 0.214, -h - 0.155, 0.341)
      box(g, dark, s * (R + 0.272), h + 0.333, 0, 0.279, 0.553, 0.551)
    }
    ring(g, steel, 0, (h - R - 0.064) / 2, 0, 0.366, 0.179, -h - R - 0.053).rotation.x = -PI / 2
    ring(g, dark, 0, h + 0.227, 0, 0.692, 0.161, 0.446).rotation.x = -PI / 2
    return {
      move(t) {
        core.rotation.order = 'YXZ'
        core.rotation.y = t
        core.rotation.x = a * deg
      },
      labels: [tag('球芯', core, 0.152, 0.164, R), tag('座圈', g, -R, 0.302, 0.208, -1)],
      metric: '摆动锥角 ' + 2 * a + '°',
    }
  }
)

const bearing = model(
  250,
  '支承',
  '双滚轮托轴',
  '轴转动 → 滚动支承',
  '两只支承轮托起上方的转轴。转轴旋转时，两个接触点都带动支承轮反转。',
  '调节两支承轮的间距，观察轴心的高度。小轴和支承轮的外缘线速度相同。这里适当留出显示间隙，未考虑接触变形。',
  [range('轴半径', 0.362, 0.785, 0.003, 0.584), range('支承半距', 1.101, 1.344, 0.003, 1.203)],
  (g, [r, d]) => {
    const R = 1.041,
      y = -0.446,
      H = y + sqrt((r + R + 0.005) ** 2 - d * d),
      h = -1.916
    bench(g, h, 5.723, 3.52)
    const shaft = group(g, 0, H, 0)
    ring(shaft, orange, 0, 0, 0, r, 0.174, 2.82)
    disc(shaft, dark, r * 0.748, 0, 1.424, 0.061, 0.029)
    const rollers = [-1, 1].map(s => {
      post(g, s * d, y, h, -1.044, 0.844)
      const p = group(g, s * d, y, 0)
      ring(p, iron, 0, 0, 0, R, 0.124, 1.187)
      ring(p, bright, 0, 0, 0.619, R, 0.887, 0.061)
      disc(p, brass, 0.716, 0, 0.613, 0.077, 0.043)
      return p
    })
    return {
      move(t) {
        shaft.rotation.z = t
        rollers.forEach(p => (p.rotation.z = (-t * r) / R))
      },
      labels: [tag('被托转轴', shaft, 0, 0, 1.446), tag('支承轮', rollers[0], 0, 0, 0.911, -1)],
      metric: '轴心高出支承轴 ' + round(H - y, 3),
    }
  }
)

const rollerBearing = model(
  270,
  '支承',
  '滚柱轴承',
  '外圈转动 → 滚柱复合运动',
  '内圈固定，每根滚柱沿轨道公转时还在自转。保持架让它们始终均匀分开。',
  '比较橙色外圈和滚柱端面的标记。按内外滚道均无滑动的条件，滚柱中心线速度等于外圈接触点线速度的一半。外圈转一圈时，保持架会转过半圈多一点。',
  [range('滚柱数', 6, 10, 1, 8, ' 个'), range('滚柱半径', 0.239, 0.419, 0.005, 0.369)],
  (g, [n, r]) => {
    const R = 1.472,
      h = -2.498
    bench(g, h, 5.413, 3.096)
    post(g, 0, 0, h, -1.161, 0.963, 0.104, 0.619)
    ring(g, dark, 0, 0, 0, R - r - 0.008, bore, 0.847)
    ring(g, steel, 0, 0, 0.447, R - r - 0.094, 0.262, 0.047)
    const outer = ring(g, orange, 0, 0, 0, R + r + 0.288, R + r + 0.006, 0.863)
    disc(outer, steel, R + r + 0.139, 0, 0.44, 0.066, 0.036)
    const holder = group(g)
    ring(holder, brass, 0, 0, -0.55, R + 0.188, R - 0.171, 0.133)
    const rolls = Array.from({ length: n }, (_, i) => {
      const [x, y] = [R * cos((TAU * i) / n), R * sin((TAU * i) / n)]
      pin(holder, x, y, -0.651, 0.559, 0.069)
      const p = ring(holder, bright, x, y, 0, r, 0.078, 0.867, 0.019)
      disc(p, dark, r * 0.584, 0, 0.442, 0.051, 0.017, 18)
      return p
    })
    return {
      move(t) {
        const u = ((R + r) * t) / (2 * R)
        holder.rotation.z = u
        outer.rotation.z = t
        rolls.forEach(o => (o.rotation.z = (u * R) / r - u))
      },
      labels: [tag('滚柱', rolls[0], 0, 0, 0.631), tag('外圈', outer, -R - r - 0.159, 0, 0.46, -1)],
      metric: '保持架转速比 ' + round((R + r) / (2 * R), 3),
    }
  }
)
export default [bayonet, union, socket, bearing, rollerBearing]
