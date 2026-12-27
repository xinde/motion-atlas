import {
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  xy,
  group,
  bench,
  post,
  pin,
  bore,
  pulley,
  sector,
  ring,
  disc,
  rodY,
  box,
  turned,
  tag,
  model,
  range,
  round,
  iron,
  steel,
  dark,
  brass,
  orange,
  belt,
} from '../lib/solid.js'
import { gearbox, lateral } from '../lib/bevel.js'
import { nut, screw } from '../lib/helix.js'

import { gear, annulus, meshAngle } from '../lib/gears.js'

import { bearing } from '../lib/transmission.js'

const loop = model(
  399,
  '螺旋',
  '双螺母收紧链环',
  '螺母转动 → 链环缩短',
  '每个半环一边是螺杆，另一边是活动螺母。两只螺母同时调节，使链环两侧等量缩短。',
  '两根螺杆朝相反方向。以同一观察方向计，两边的螺母反向旋转。改变螺距，可以比较同样圈数下的长度变化。示例固定下半环，保留两侧的转动接头。',
  [range('螺距', 0.164, 0.302, 0.002, 0.232), range('行程圈数', 1, 4, 1, 3, ' 圈')],
  (g, [p, n]) => {
    const h = -3.181
    bench(g, h, 4.617, 3.042)
    const top = group(g)
    const nuts = []
    for (const i of [-1, 1]) {
      const p1 = i > 0 ? top : g
      sector(p1, i > 0 ? steel : iron, 0, 1.84 * i, 0, 1.167, 0.736, i < 0 ? PI : 0, i < 0 ? TAU : PI, 0.448)
      const A = gearbox(p1, 0.957 * i)
      rodY(p1, iron, 0.957 * i, 1.577 * i, 0, 0.218, 0.659)
      screw(A, steel, 0, 0, 0, 0.161, 0.248, p, 2.693)
      const rr = gearbox(i < 0 ? top : g, 0.957 * i)
      const N = nut(rr, orange, 0, 0, 0, 0.161, 0.248, p, 0.636, { outer: 0.395 })
      nuts.push([N, i])
      ring(rr, dark, 0, 0, -i * 0.837, 0.339, 0.266, 1.014)
      rodY(i < 0 ? top : g, iron, 0.957 * i, -1.609 * i, 0, 0.281, 0.477)
    }
    box(g, dark, 0, -3.07, 0, 1.595, 0.22, 0.811)
    return {
      move(t) {
        const v = PI * n * (1 + cos(t))
        top.position.y = (v * p) / TAU
        for (const [N, i] of nuts) N.rotation.z = -v * i
      },
      labels: [tag('套筒螺母', nuts[0][0], 0, -0.374, 0.169, -1), tag('上半环', top, 0.413, 2.724, 0.239)],
      metric: '总调节量 ' + round(p * n),
    }
  }
)

const opposite = model(
  402,
  '擒纵',
  '双摆轮擒纵',
  '摆杆摇动 → 双轮反向',
  '一个摆架带着内外两条齿圈，分别啮合两根摆轴上的小齿轮。两只摆轮同步反向摆动。',
  '内啮合与外啮合的方向关系相反。虽然摆架只做短程摆动，两个小轮却能获得相反的较大摆角。本例把原图中的扇齿延伸成完整齿圈，便于观察两条传动路径。',
  [range('摆架半角', 7, 19, 1, 12, '°'), range('小轮齿数', 12, 18, 2, 14, ' 齿')],
  (g, [a, n]) => {
    const h = -2.597,
      m = 3.55 / 50,
      R = (m * n) / 2,
      D = 1.775 + R,
      X = 1.775 - R
    bench(g, h, 7.557, 4.277)
    post(g, 0, 0, h, -1.674, 1.512)
    const frame = group(g)
    gear(frame, 0, 0, -0.441, 50, m, iron)
    annulus(frame, 0, 0, 0.103, 50, m, dark)
    let pivot = group(frame)
    box(pivot, steel, 0, 1.014, 0.459, 0.226, 1.786, 0.143)
    ring(pivot, brass, 0, 0, 0.502, 0.247, bore, 0.147)
    const wheels = [0, 1].map(j => {
      const x = j ? X : -D,
        z = j ? 0.103 : -0.441
      post(g, x, 0, h, j ? 1.649 : -1.284, j ? 1.931 : 1.478)
      if (j) pin(g, x, 0, -0.188, 1.521, 0.096, 0)
      const p = gear(g, x, 0, z, n, m, orange, { window: 0, d: 0.316 })
      pulley(p, 0, 0, 1.043 - z, 0.929, j ? iron : brass, 0.166, 5)
      return p
    })
    return {
      move(t) {
        const v = (sin(t) * a * PI) / 180
        frame.rotation.z = v
        wheels[0].rotation.z = meshAngle(v, 50, n, PI)
        wheels[1].rotation.z = PI / n + (v * 50) / n
      },
      labels: [tag('左摆轮', wheels[0], 0, 0, 1.773, -1), tag('右摆轮', wheels[1], 0, 0, 1.17)],
      metric: '摆轮半角 ' + round((a * 50) / n, 1) + '°',
    }
  }
)
const friction = model(
  413,
  '摩擦',
  '压紧式橡胶摩擦轮',
  '轴向夹紧 → 径向胀大',
  '两块金属夹板挤压橡胶盘，使它的边缘向外伸出，逐渐压入另一只轮的 V 形槽。',
  '切到俯视图，调节夹紧量可以同时看见轮宽变窄、外径增大。模型用设定的几何关系近似橡胶变形，达到接触位置后按理想滚动给出速比。',
  [range('夹紧程度', 0, 100, 1, 100, '%'), range('槽底半径', 0.862, 1.293, 0.001, 1.067)],
  (g, [p, R]) => {
    const r = 1.342,
      d = R + r + 0.012,
      x = r - d * 0.5 - d * 0.5,
      X = x + d,
      h = -2.052
    bench(g, h, 7.421, 4.27)
    for (const v of [x, X]) post(g, v, 0, h, -1.361, 1.254)
    const left = turned(g, iron, x, 0, 0, [
      [-0.717, R + 0.398],
      [-0.425, R + 0.398],
      [0, R],
      [0.425, R + 0.398],
      [0.717, R + 0.398],
    ])
    disc(left, orange, R * 0.648, 0, 0.736, 0.089, 0.041)
    const wheel = group(g, X)
    const u = p / 100,
      w = 0.545 - 0.199 * u,
      r1 = r - 0.223 * (1 - u)
    turned(wheel, belt, 0, 0, 0, [
      [-w, r1 - 0.447],
      [0, r1],
      [w, r1 - 0.447],
    ])
    for (const i of [-1, 1]) ring(wheel, steel, 0, 0, i * (w + 0.076), r - 0.47, bore, 0.143)
    disc(wheel, orange, 0.681, 0, w + 0.169, 0.071, 0.042)
    ring(wheel, brass, 0, 0, w + 0.336, 0.318, bore, 0.418)
    return {
      move(t) {
        wheel.rotation.z = t
        left.rotation.z = p >= 95 ? (-t * r) / R : 0
      },
      labels: [tag('橡胶盘', wheel, -0.876, 0.614, 0), tag('螺母', wheel, 0, 0, w + 0.577, 1, 1)],
      metric: p < 95 ? '放松' : '压紧传动',
    }
  }
)
const scrollGear = model(
  414,
  '齿轮',
  '螺旋齿盘移轮',
  '轴向滑移 → 渐变速比',
  '小齿轮沿着花键轴移动，依次与螺旋线上的销齿接触。离中心越远，输出角速度越高。',
  '每个销钉的间隔按螺旋线上的弧长安排。示意轮以接触半径积分计算转角，端部反向，沿同一条销列退回。花键传动简化为滑动轴。',
  [range('径向增量', 0.617, 1.238, 0.003, 0.941), range('小轮齿数', 11, 17, 1, 13, ' 齿')],
  (g, [s, n]) => {
    const h = -2.774,
      x = -0.644,
      R = 2.219,
      r0 = R - s,
      D = s / TAU,
      m = 0.084,
      r = (m * n) / 2
    bench(g, h, 7.977, 3.614)
    post(g, x, 0, h, -0.992, 0.174)
    const wheel = group(g, x)
    ring(wheel, iron, 0, 0, -0.296, R + 0.251, bore, 0.249)
    const F = u => (r0 * u + (D * u * u) / 2) / (PI * m)
    for (let j = 0; j < F(TAU); j++) {
      const v = (sqrt(r0 * r0 + 2 * j * PI * m * D) - r0) / D
      disc(wheel, brass, ...xy(0, 0, r0 + D * v, v), -0.069, 0.031, 0.181, 18)
    }
    const axis = lateral(group(g, x))
    const z = r - 0.077
    pin(axis, -z, 0, 0.431, 4.146)
    const b = gear(axis, -z, 0, r0, n, m, orange, { d: 0.207, width: 0.155, add: 0.736, window: 0 })
    const holder = group(g, 0, 0, z)
    bearing(holder, x + 3.59, 0, h)
    return {
      move(t) {
        const u = PI + 2.652 * sin(t)
        wheel.rotation.z = -u
        b.position.z = r0 + D * u
        b.rotation.z = PI / n - (F(u) * TAU) / n
      },
      labels: [tag('小齿轮', b, 0, 0, 0.151), tag('螺旋齿盘', wheel, -0.996, 0.818, -0.121, -1)],
    }
  }
)
export default [loop, opposite, friction, scrollGear]
