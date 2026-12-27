import {
  T,
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  model,
  pick,
  range,
  round,
  group,
  bench,
  post,
  pin,
  bore,
  box,
  ring,
  disc,
  ball,
  mesh,
  pulley,
  rodX,
  rodY,
  strut,
  coil,
  tag,
  orange,
  iron,
  steel,
  bright,
  brass,
  paint,
  dark,
} from '../lib/solid.js'
import { trio, bearing } from '../lib/transmission.js'
import { bevel, lateral, bevelAngle } from '../lib/bevel.js'
import { load } from '../lib/hoist.js'

const dynamometer = model(
  372,
  '量具',
  '怀特差动测功器',
  '传递转矩 → 框架反力',
  '四只锥齿轮装在同一环架中。固定环架，输入轴会带动输出轴反向旋转，松开后框架也可以转动。',
  '调节环架跟随程度，比较同一输入下两根轴的转速。当环架被约束时，挂在带子上的砝码可用来衡量反力矩。这里只展示不同约束下的差动关系。',
  [range('环架跟随', 0, 100, 1, 0, '%'), range('轮齿数', 16, 24, 2, 18, ' 齿')],
  (g, [v, n]) => {
    const h = -2.534
    bench(g, h, 6.338, 4.526)
    const { l, r, upright, fork } = trio(g, n, 1.756 / n, { carrier: true, balance: false })
    const axis = group(fork)
    axis.rotation.x = PI / 2
    const lower = bevel(axis, n, n, 1.756 / n, orange)
    const support = ring(fork, dark, 0, 0, 0, 1.908, 1.729, 0.576, 0.023)
    support.rotation.y = PI / 2
    for (const i of [-1, 1]) {
      bearing(g, i * 2.512, 0, h)
      ring(fork, iron, 0, i * 1.474, 0, 0.213, bore, 0.517).rotation.x = PI / 2
      rodY(fork, bright, 0, i * 1.273, 0, 0.094, 0.957)
    }
    rodX(g, steel, 0, 0, 0, 0.104, 5.821)
    if (!v) {
      rodY(g, brass, 0, -0.314, 1.96, 0.036, 2.382)
      load(g, 0, -1.482, 1.941, 0.607, 0.589)
      disc(g, iron, 0, 0.783, 1.949, 0.079, 0.241)
    }
    return {
      move(t) {
        const c = (v / 100) * t
        fork.rotation.x = c
        r.rotation.z = bevelAngle(0, n, n, 1) + t
        l.rotation.z = bevelAngle(0, n, n, -1) + t - 2 * c
        upright.rotation.z = c - t
        lower.rotation.z = c - t
      },
      labels: [tag('环架', fork, 0, 1.819, 0, -1), tag('传动轮', r, 0, 0, 1.062)],
      metric: '输出相对转速 ' + round(v / 50 - 1, 2) + '×',
    }
  }
)
const resistance = model(
  373,
  '量具',
  '滚动阻力演示车',
  '车轮滚动 → 弹簧指示',
  '试验车停在转鼓上方，拉簧的伸长表示水平方向的牵引阻力。',
  '原装置分别改变转鼓速度和载重。这里按原书的简化假设，阻力与载重成比例，转速只改变滚动速度。该关系不能直接代替真实车辆的阻力测量。',
  [range('载荷档位', 1, 5, 1, 3, ' 档'), range('转鼓转速', 0.4, 2, 0.1, 1, '×')],
  (g, [k, v]) => {
    const x = -0.817,
      h = -2.716,
      y = -0.617,
      r = 1.692,
      a = 0.413,
      H = y + sqrt((r + a + 0.008) ** 2 - 0.68 ** 2)
    bench(g, h, 7.372, 3.289)
    post(g, x, y, h, -0.914, 0.467)
    const drum = pulley(g, x, y, 0, r, iron, 0.727, 6)
    const wheels = [-1, 1].map(i => {
      const c = x + i * 0.68
      const o = pulley(g, c, H, 0, a, dark, 0.417, 4)
      pin(g, c, H, -0.513, 0.31)
      box(g, steel, c, H + 0.217, -0.432, 0.213, 0.675, 0.162)
      return o
    })
    box(g, orange, x, H + 0.528, -0.139, 2.138, 0.202, 1.011)
    for (let i = 0; i < k; i++)
      box(g, iron, x, H + 0.748 + i * 0.216, -0.142, 1.519 - i * 0.109, 0.213, 0.689, 0.046)
    const U = x + 1.074,
      Y = H + 0.527
    coil(g, brass, [U, Y, 0], [1.728 + k * 0.153, Y, 0], 0.14, 0.021)
    rodX(g, dark, 2.287 + k * 0.071, Y, 0, 0.09, 1.145 - k * 0.145)
    box(g, paint, 2.858, (h + Y + 0.147) / 2, 0, 0.338, Y + 0.147 - h, 0.434)
    return {
      move(t) {
        drum.rotation.z = t * v
        wheels.forEach(o => (o.rotation.z = (-t * v * r) / a))
      },
      labels: [tag('载荷', g, x, H + 0.721, 0.283, -1), tag('指示弹簧', g, 1.586, Y, 0.113)],
      metric: '示意伸长 ' + round(k * 0.153, 3),
    }
  }
)

const runner = model(
  375,
  '加工',
  '双轮辗磨机',
  '绕轴公转 → 辊轮自转',
  '一根横轴带着两个重轮绕中心轴公转。两轮压在磨盘上，沿环形路线滚动。',
  '接触处不打滑时，每转过一圈公转，辊轮滚过的距离等于轨迹周长。增大轨道半径，或减小辊轮半径，辊轮都要转过更多圈。',
  [range('轨道半径', 1.138, 1.948, 0.005, 1.568), range('辊轮半径', 0.531, 0.963, 0.003, 0.798)],
  (g, [R, r]) => {
    const h = -1.58
    bench(g, h, 5.921, 5.78)
    const surface = h + 0.342
    rodY(g, dark, 0, h + 0.171, 0, 2.697, 0.342)
    ring(g, steel, 0, surface + 0.19, 0, 2.703, 2.541, 0.376).rotation.x = PI / 2
    const frame = group(g, 0, surface + r + 0.009)
    rodX(frame, bright, 0, 0, 0, 0.104, 2 * R + 0.976)
    rodY(frame, iron, 0, 0.269, 0, 0.241, 2 * r + 0.486)
    const rolls = [-1, 1].map(i => {
      const root = lateral(frame)
      const o = pulley(root, 0, 0, i * R, r, i === 1 ? iron : orange, 0.617, 4)
      ring(o, dark, 0, 0, 0, r + 0.005, r - 0.076, 0.653, 0.022)
      return o
    })
    return {
      move(t) {
        frame.rotation.y = t
        rolls.forEach((o, j) => (o.rotation.z = ((j ? -1 : 1) * t * R) / r))
      },
      labels: [tag('辗轮', rolls[1], 0, 0, 0.347), tag('立轴', frame, 0, r + 0.31, 0, -1)],
      metric: '每公转一圈自转 ' + round(R / r) + ' 圈',
    }
  }
)
const tread = model(
  [376, 377],
  '传动轮',
  '踏轮动力机构',
  '交替踏压 → 持续旋转',
  '踏板布置在鼓轮内侧或外侧，作用在偏离轴线位置的向下力使轮子旋转。',
  '比较两种踏板位置。从侧面看，踏板把压力传到轮缘，再把转矩传给轴。模型只保留踏轮机构，省略原图的人、动物和外围传动。',
  [pick('踏板面', ['轮内', '轮外']), range('踏板数', 10, 26, 1, 18, ' 块')],
  (g, [k, n]) => {
    const r = 1.969,
      h = -2.633
    bench(g, h, 5.323, 4.398)
    post(g, 0, 0, h, -1.839, 1.517)
    const drum = group(g)
    pulley(drum, 0, 0, -1.094, r, iron, 0.231, 6)
    ring(drum, dark, 0, 0, 1.119, r, r - 0.149, 0.17)
    for (let j = 0; j < n; j++) {
      const b = group(drum)
      b.rotation.z = (j * TAU) / n
      const p = box(
        b,
        j % 4 ? steel : orange,
        r + (k ? 0.116 : -0.222),
        0,
        0,
        k ? 0.466 : 0.183,
        k ? 0.132 : Math.min(0.583, 9.553 / n),
        2.213
      )
      p.rotation.z = k ? 0.196 : 0
    }
    return {
      move(t) {
        drum.rotation.z = t
      },
      labels: [tag('踏板', drum, r, 0, 0.891), tag('转轴', g, 0, 0, 1.623, -1)],
      metric: '相邻踏板夹角 ' + round(360 / n) + '°',
    }
  },
  { aliases: { 376: '内踏轮', 377: '外踏轮' }, presets: { 377: [1, 14] } }
)

const grind = model(
  393,
  '加工',
  '偏心镜片抛光杯',
  '偏心回转 → 球面研磨',
  '倾斜的抛光杯贴在球面上，既绕主轴公转，也能绕自身轴线自转。',
  '用杯口上的橙色圆点作标记，比较它每次回到相同方位时的位置。改变倾角会改变研磨轨迹的范围。这里按给定速比表示摩擦带来的自转。',
  [range('杯轴倾角', 12, 46, 1, 29, '°'), range('自转比例', 0.28, 1.36, 0.01, 0.63, '×')],
  (g, [a, v]) => {
    const h = -1.854,
      R = 1.288
    bench(g, h, 5.637, 5.082)
    rodY(g, dark, 0, -1.387, 0, 1.362, 0.924)
    ball(g, bright, 0, 0, 0, R)
    const frame = group(g),
      cup = group(frame)
    cup.rotation.z = (-a * PI) / 180
    const head = group(cup)
    const pts = []
    for (const s of [1, -1])
      for (let i = 0; i <= 26; i++) {
        const u = 0.063 + (0.486 * (s > 0 ? i : 26 - i)) / 26
        const r = R + (s > 0 ? 0.017 : 0.141)
        pts.push(new T.Vector2(r * sin(u), r * cos(u)))
      }
    pts.push(pts[0])
    mesh(head, new T.LatheGeometry(pts, 74), iron)
    rodY(cup, brass, 0, 1.524, 0, 0.174, 0.188)
    ball(head, orange, 0.58, 1.295, 0, 0.099)
    rodY(cup, steel, 0, 1.757, 0, 0.098, 0.529)
    const P = [2.037 * sin((a * PI) / 180), 2.037 * cos((a * PI) / 180), 0]
    ball(frame, brass, ...P, 0.157)
    strut(frame, dark, P, [0, 2.406, 0], 0.102)
    rodY(frame, iron, 0, 2.856, 0, 0.133, 1.082)
    box(g, paint, 0, 0.609, -1.922, 0.36, 4.989, 0.31)
    box(g, paint, 0, 3.011, -1.026, 0.266, 0.271, 1.737)
    ring(g, brass, 0, 3.011, 0, 0.244, 0.152, 0.342).rotation.x = PI / 2
    return {
      move(t) {
        frame.rotation.y = t
        head.rotation.y = -t * v
      },
      labels: [tag('抛光杯', head, 0.523, 1.241, 0.07), tag('球面', g, -0.848, 0.132, 0.946, -1, 1)],
    }
  }
)
export default [dynamometer, resistance, runner, tread, grind]
