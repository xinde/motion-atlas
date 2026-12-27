import {
  T,
  abs,
  PI,
  TAU,
  sin,
  cos,
  xy,
  place,
  range,
  pick,
  model,
  round,
  group,
  arm,
  pin,
  bore,
  box,
  ring,
  disc,
  rodX,
  plate,
  hole,
  polygon,
  bolt,
  post,
  bench,
  tag,
  orange,
  dark,
  steel,
  iron,
  brass,
  paint,
  mat,
} from '../lib/solid.js'

import { gearbox } from '../lib/bevel.js'
import { screw, nut } from '../lib/helix.js'
const timber = mat(0xc48a52, 0.196, 0.573)

const grips = model(
  [174, 180],
  '夹持',
  '偏心工作台夹具',
  '工件进给 → 偏心夹紧',
  '推入板材，偏心夹头转到开口更小的位置。换成单侧夹头，可以和固定靠山一起使用。',
  '偏心轮绕固定销旋转时，离轴心较远的一侧逐渐靠近板材。这里将原图的异形夹爪简化为偏心圆轮，用设定的相位展示推入和松开，忽略自锁所需的摩擦条件。',
  [
    pick('夹持方式', ['双偏心', '单侧靠山']),
    range('工件厚度', 0.449, 1.152, 0.001, 0.836),
    range('偏心距', 0.131, 0.389, 0.003, 0.248),
  ],
  (g, [k, w, e]) => {
    const r = 0.84,
      h = -2.796
    bench(g, h, 7.27, 2.861)
    box(g, paint, 0.31, -0.198, -0.596, 2.281, 5.191, 0.277)
    box(g, steel, 1.786, 0, -0.469, 4.433, w - 0.184, 0.173)
    const work = group(g)
    box(work, timber, 0, 0, 0, 4.318, w, 0.746, 0.042)
    const cams = [-1, 1].map(i => {
      if (i < 0 && k) {
        box(g, steel, 0, -w / 2 - 0.211, 0, 3.541, 0.403, 0.932, 0.04)
        return null
      }
      const y = i * (r + w / 2 + e + 0.007)
      pin(g, 0, y, -0.717, 0.518)
      const p = group(g, 0, y, 0),
        s = new T.Shape()
      s.absarc(e, 0, r - 0.019, 0, TAU)
      hole(s, 0, 0, bore + 0.019)
      plate(p, i < 0 ? steel : orange, s, 0, 0, 0, 0.707, 0.019)
      ring(p, iron, 0, 0, 0.409, 0.218, bore, 0.123, 0.013)
      disc(p, brass, e + 0.574, 0, 0.374, 0.082, 0.041)
      return p
    })
    return {
      move(t) {
        const u = 0.5 - 0.5 * cos(t)
        work.position.x = 3.354 - u * 3.501
        cams.forEach((p, j) => {
          if (p) p.rotation.z = ((j ? -1 : 1) * u * PI) / 2
        })
      },
      labels: [tag('偏心夹头', cams[1], 0.464, 0, 0.366, -1), tag('工件', work, 1.134, 0, 0.381, 1, 1)],
      metric: '夹紧间隙 ' + round(w + 0.014, 3),
    }
  },
  { aliases: { 174: '双侧偏心夹', 180: '单侧台夹' }, presets: { 180: [1, 0.84, 0.248] } }
)

const disengage = model(
  [176, 177],
  '离合',
  '转槽式曲柄离合',
  '转动导槽 → 传动与脱开',
  '把开口槽转过九十度。销进入径向槽时带着曲柄走，槽沿切向时销从开口通过。',
  '从正面看，两根曲柄同轴。模型把原图中的槽环画成两条平行槽边，避免遮住销的轨迹。切换到脱开后，输出臂停下，输入曲柄仍可整周旋转。',
  [pick('槽口方向', ['径向接合', '切向脱开']), range('销轴半径', 1.54, 2.2, 0.01, 1.82)],
  (g, [k, r]) => {
    const h = -r - 0.806
    bench(g, h, 6.245, 3.467)
    post(g, 0, 0, h, -0.969, 1.021)
    const drive = arm(g, orange, r, -0.41, 0.217, 0.164)
    pin(drive, r, 0, -0.112, 0.708, 0.091)
    const out = arm(g, iron, r, 0.728, 0.239, 0.212, { holes: [[0, 0, bore]], flat: true })
    const head = group(out, r, 0, -0.734)
    head.rotation.z = k ? PI / 2 : 0
    disc(head, dark, 0, 0, 0.533, 0.519, 0.149)
    for (const i of [-1, 1]) box(head, steel, 0, i * 0.379, 0.139, 0.86, 0.204, 0.658, 0.044)
    return {
      move(t) {
        drive.rotation.z = t
        out.rotation.z = k ? PI / 2 : t
      },
      labels: [tag('输入臂', drive, 0.923, 0, 0.102, -1), tag('槽环', head, 0, 0.38, 0.479)],
      metric: k ? '输出静止' : '同相同速',
    }
  },
  { presets: { 177: [1, 1.82] }, aliases: { 176: '曲柄离合接通', 177: '曲柄离合脱开' }, angle: 63 }
)

const lever = model(
  190,
  '夹持',
  '丝杠杠杆压板',
  '螺杆升降 → 反向压紧',
  '拧动右侧螺杆，让它顶起压板的一端。压板绕支点摆动，另一端便压向工件。',
  '增大支点到螺杆的距离，可以增大理论夹紧力，但压板工作端的位移也相应减小。模型按螺杆顶端与压板下表面相切解算角度。',
  [range('螺距', 0.164, 0.321, 0.001, 0.231), range('右侧力臂', 1.625, 2.339, 0.002, 2.101)],
  (g, [p, L]) => {
    const h = -2.06,
      y = 0.726,
      x = -0.407,
      X = L + x
    bench(g, h, 7.899, 3.24)
    post(g, x, y, h, -0.687, 0.424)
    const bar = arm(g, steel, 2.063 + L, 0.138, 0.184, 0.257, {
      holes: [[1.694, 0, bore]],
      flat: true,
      bush: false,
    })
    const ax = gearbox(g, X, 0, 0.138)
    const wheel = screw(ax, iron, 0, 0, 0, 0.189, 0.293, p, 2.857)
    nut(ax, orange, 0, 0, -0.368, 0.189, 0.293, p, 0.69, { outer: 0.61, phase: (-0.368 * TAU) / p })
    box(g, dark, X, -1.212, -0.986, 0.61, 1.675, 0.346)
    box(g, dark, X, -0.486, -0.639, 0.51, 0.311, 0.796)
    disc(wheel, brass, 0, 0, 1.457, 0.189, 0.073)
    rodX(wheel, steel, 0, 0, -1.459, 0.084, 1.464)
    const angle = t => {
      let a = -0.782,
        b = 0.782
      for (let i = 0; i < 20; i++) {
        const u = (a + b) / 2
        if (L * sin(u) - (1.495 + t - y) * cos(u) < 0.19 + 0.189 * abs(sin(u))) a = u
        else b = u
      }
      return a
    }
    const phi = angle(0.147)
    const Y = y - 1.694 * sin(phi) - 0.187
    box(g, timber, x - 1.434, (Y + h) * 0.5, 0.138, 1.222, Y - h, 0.841, 0.023)
    return {
      move(t) {
        const v = 0.147 - 0.5 * p * (1 + cos(t))
        wheel.position.z = v
        wheel.rotation.z = (v * TAU) / p
        const a = angle(v)
        place(bar, xy(x, y, -1.694, a), a)
      },
      labels: [tag('压板', bar, 0.619, 0, 0.141, -1), tag('调节螺杆', wheel, 0, 0, 0.782)],
      metric: '杠杆力臂比 ' + round(L / 1.694),
    }
  }
)

const wedge = model(
  381,
  '夹持',
  '双楔木工夹',
  '沿槽推进 → 两侧夹紧',
  '把两片楔块沿斜面推入，平行内侧面便会同时靠近木板。',
  '斜面把长距离的纵向进给变成短距离横向夹紧。斜率越小，单位行程内的开口变化越小。模型展示理想刚体约束，不估算摩擦与自锁。',
  [range('楔面斜率', 0.14, 0.328, 0.002, 0.244), range('板宽', 0.674, 1.536, 0.002, 1.12)],
  (g, [s, w]) => {
    const b = -2.812
    bench(g, b, 6.741, 3.427)
    box(g, dark, 0, -0.073, -0.673, 6.175, 5.465, 0.323)
    box(g, timber, 0, 0, -0.116, w, 5.317, 0.718, 0.026)
    const rows = [-1, 1].map(i => {
      const p = group(g)
      p.scale.x = i
      const d = w / 2 + 0.472
      polygon(
        p,
        iron,
        [
          [d, -1.655],
          [2.744, -1.655],
          [2.744, 2.124],
          [d + 3.779 * s, 2.124],
        ],
        0,
        0.987,
        [],
        0.01
      )
      for (const y of [-1.138, 1.583]) bolt(p, 2.467, y, 0.508)
      const slide = group(p)
      polygon(
        slide,
        orange,
        [
          [0, 0],
          [0.403, 0],
          [0.403 + 1.676 * s, 1.676],
          [0, 1.676],
        ],
        0,
        0.775,
        [],
        0.011
      )
      box(slide, brass, 0.286, 1.802, 0, 0.531, 0.267, 0.826)
      return slide
    })
    return {
      move(t) {
        const f = 0.794 * (1 + cos(t))
        rows.forEach(o => place(o, [w / 2 + 0.026 + f * s, -1.651 + f]))
      },
      labels: [tag('楔块', rows[0], 0.211, 1.403, 0.412, -1), tag('斜面', g, 1.928, 0.187, 0.501)],
      metric: '开口变化 ' + round(3.176 * s),
    }
  }
)
export default [grips, disengage, lever, wedge]
