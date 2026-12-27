import {
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  min,
  max,
  mod,
  xy,
  place,
  range,
  pick,
  model,
  group,
  bench,
  post,
  pulley,
  ring,
  disc,
  rodY,
  rodX,
  box,
  ball,
  pin,
  tag,
  steel,
  brass,
  iron,
  orange,
  dark,
  bright,
  paint,
} from '../lib/solid.js'
import { polar, cam, rockerAngle } from '../lib/cam.js'
import { lateral } from '../lib/bevel.js'
import { sweep } from '../lib/helix.js'
import { bearing } from '../lib/transmission.js'
import { connecting } from '../lib/linkage.js'

const axial = model(
  136,
  '凸轮',
  '齿形端面凸轮',
  '连续旋转 → 短程振动',
  '端面的斜坡轮流经过顶杆。轮廓变了，顶杆起落的快慢也跟着变。',
  '选择缓升陡降，比较顶杆的推进行程和回程。切到波形轮廓，两个方向的速度变化就对称了。为了看清接触，省略原图顶住从动件的弹簧。',
  [
    range('轮廓齿数', 3, 12, 1, 7, ' 齿'),
    pick('曲线', ['缓升陡降', '正弦']),
    range('升程', 0.173, 0.471, 0.001, 0.366),
  ],
  (g, [n, k, H]) => {
    const h = -1.84,
      X = -1.153,
      R = 1.521,
      S = 1.222
    bench(g, h, 6.461, 3.758)
    const axis = lateral(g)
    pin(axis, 0, 0, -2.972, 0.209)
    bearing(g, -2.628, 0, h)
    const wheel = pulley(axis, 0, 0, X, R, orange, 0.256, 6)
    const z = u => {
      const a = mod(n * (PI / 2 - u), TAU) / TAU
      return H * (k ? 0.5 - 0.5 * cos(TAU * a) : min(a / 0.793, (1 - a) / 0.207))
    }
    sweep(
      wheel,
      steel,
      t => {
        const a = TAU * t
        return [
          [1.073, 0.124],
          [1.073, z(a) + 0.223],
          [1.412, z(a) + 0.223],
          [1.412, 0.124],
        ].map(([r, d]) => [r * cos(a), r * sin(a), d])
      },
      n * 46
    )
    const slider = group(g, 0, S, 0)
    ball(slider, brass, 0, 0, 0, 0.09)
    rodX(slider, bright, 1.774, 0, 0, 0.084, 3.399)
    const seat = group(g, 1.42, S, 0)
    ring(seat, dark, 0, 0, 0, 0.301, 0.101, 0.738).rotation.y = PI / 2
    box(g, paint, 1.42, (h + S) / 2 - 0.09, 0, 0.421, S - h - 0.18, 0.42)
    return {
      move(t) {
        wheel.rotation.z = t
        let x = 0
        for (let i = -14; i <= 14; i++) {
          const u = (0.09 * i) / 14
          x = max(x, z(PI / 2 - t + u / S) + sqrt(0.09 ** 2 - u * u))
        }
        slider.position.x = X + 0.237 + x
      },
      labels: [tag('端面', wheel, 1.214, 0, 0.311, -1), tag('从动杆', slider, 1.061, 0, 0.096)],
      metric: '每圈推动 ' + n + ' 次',
    }
  }
)

const pair = model(
  [149, 150],
  '凸轮',
  '多片凸轮配气',
  '连续旋转 → 分时升降',
  '同轴的几片凸轮各有不同的相位或升程。比较两根推杆交替升降和单杆选择不同凸轮的效果。',
  '图 149 的两片凸轮错开工作。图 150 则沿轴向选用不同升程的凸轮，可以改变阀门的开度。摇臂的角度按凸轮轮廓和杠杆下表面相切的位置计算。',
  [pick('配气方式', ['交替升降', '小升程', '中升程', '大升程']), range('相位差', 90, 252, 1, 180, '°')],
  (g, [mode, phase]) => {
    const x = -1.017,
      y = -0.396,
      h = -2.032,
      D = 3.119,
      U = 0.882,
      L = 4.233
    bench(g, h, 6.572, 5.337)
    post(g, x, y, h, -1.991, 1.812)
    post(g, x + D, y + U, h, -2.076, 1.869)
    const cams = Array.from({ length: mode ? 3 : 2 }, (_, i) => {
      const z = mode ? (i + 1 - mode) * 0.753 : i * 1.638 - 0.819,
        v = mode ? 0.317 * (i + 1) : 0.843
      const pts = polar(a => 0.503 + v * max(0, cos(a)) ** 3)
      const disk = cam(g, x, y, z, pts, i ? steel : orange, 0.34)
      if (mode && i !== mode - 1) return { disk }
      const rocker = group(g, x + D, y + U, z)
      const lever = connecting(rocker, iron, L, 0, 0.165)
      lever.rotation.z = PI
      const link = group(g, 0, 0, z + 0.321)
      disc(link, brass, 0, 0, 0, 0.098, 0.148)
      rodY(link, bright, 0, 0.864, 0, 0.077, 1.621)
      rodY(link, dark, 0, 1.69, 0, 0.163, 0.08)
      disc(rocker, bright, -1.091, 0, 0.131, 0.084, 0.224)
      return { disk, lever, pts, link, rocker }
    })
    return {
      move(t) {
        cams.forEach(({ disk, pts, rocker, link }, i) => {
          const a = t + (i * phase * PI) / 180
          disk.rotation.z = a
          if (rocker) {
            const u = rockerAngle(pts, a, D, U, 0.165)
            rocker.rotation.z = u
            place(link, xy(x + D, y + U, -1.091, u))
          }
        })
      },
      labels: [
        tag('凸轮组', cams[0].disk, -0.334, 0, 0.197, -1),
        tag('阀杆', cams.find(c => c.link).link, 0, 1.22, 0.076),
      ],
    }
  },
  { presets: { 150: [2, 120] }, aliases: { 149: '错相双凸轮', 150: '变升程配气凸轮' } }
)

const rollers = model(
  [153, 154],
  '凸轮',
  '销轮拨杆机构',
  '间断接触 → 往复输出',
  '轮缘上的销钉依次经过摇杆。接触时推起一端，离开后从动杆在下一根销或重物的作用下返回。',
  '图 153 用拨钉和肘杆交替推动及复位，图 154 靠重物回拉。这里用销列的外包络计算杠杆角度，输出端用连杆和配重示意两种回程。',
  [
    range('轮缘销数', 3, 7, 1, 4, ' 根'),
    pick('回位件', ['推杆', '配重']),
    range('销圆半径', 0.731, 1.219, 0.001, 1.052),
  ],
  (g, [n, k, r]) => {
    const x = -1.229,
      y = -0.671,
      h = -2.366,
      d = 2.162
    bench(g, h, 7.366, 3.593)
    post(g, x, y, h, -1.052, -0.139)
    const disk = pulley(g, x, y, -0.488, r + 0.209, iron, 0.378)
    const pts = []
    for (let j = 0; j < n; j++) {
      const [X, Y] = xy(0, 0, r, (j * TAU) / n)
      disc(disk, brass, X, Y, 0.429, 0.109, 0.566)
      for (let a = 0; a < 32; a++) pts.push(xy(X, Y, 0.109, (TAU * a) / 32))
    }
    const U = r + 0.096,
      P = [x + d, y + U]
    post(g, ...P, h, -0.821, 0.83)
    const lever = group(g, ...P, 0)
    const arm1 = connecting(lever, orange, d + 1.183, 0)
    arm1.rotation.z = PI
    const arm2 = connecting(lever, steel, 1.465, 0.266)
    arm2.rotation.z = k ? 0 : PI / 2
    pin(arm2, 1.465, 0, -0.125, 0.525)
    const out = group(g)
    if (k) {
      rodY(out, bright, 0, -0.824, 0.948, 0.068, 1.627)
      box(out, dark, 0, -1.708, 0.948, 0.683, 0.516, 0.527)
    } else {
      rodX(out, bright, -0.813, 0, 0.961, 0.084, 4.447)
      box(out, brass, 0, 0, 0.954, 0.166, 0.198, 0.156)
    }
    return {
      move(t) {
        disk.rotation.z = t
        const a = rockerAngle(pts, t, d, U, 0.171)
        lever.rotation.z = a
        place(out, xy(...P, 1.465, a + arm2.rotation.z))
      },
      labels: [tag('拨钉', disk, r, 0, 0.735, -1), tag(k ? '配重' : '推杆', out, 0, k ? -1.717 : 0, 1.157)],
    }
  },
  { aliases: { 153: '销轮推杆回程', 154: '销轮重力回程' }, presets: { 154: [3, 1, 1.052] } }
)
export default [axial, pair, rollers]
