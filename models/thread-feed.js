import {
  PI,
  TAU,
  sin,
  mod,
  min,
  max,
  group,
  bench,
  post,
  pin,
  bore,
  pulley,
  ring,
  rodX,
  box,
  tag,
  model,
  range,
  pick,
  round,
  orange,
  iron,
  steel,
  dark,
  brass,
  bright,
  paint,
} from '../lib/solid.js'
import { screw, nut } from '../lib/helix.js'
import { gearbox, lateral } from '../lib/bevel.js'
import { gear, rack, meshAngle } from '../lib/gears.js'
import { bearing } from '../lib/transmission.js'

const travel = model(
  104,
  '螺旋',
  '行走蜗轮滑座',
  '蜗轮转动 → 滑座平移',
  '固定长螺杆，转动蜗轮，轮轴便带着整个滑座沿螺杆移动。',
  '它与固定轮轴的蜗杆传动使用同一对啮合件。这里让蜗轮连同轴承座移动，每越过一齿，轮心就移过一个螺距。演示时左右往返。',
  [range('蜗轮齿数', 14, 22, 2, 18, ' 齿'), range('单程跨齿', 3, 8, 1, 6, ' 齿')],
  (g, [n, k]) => {
    const m = 0.116,
      R = (n * m) / 2,
      r = 0.418,
      y = 0.378,
      h = y - R - 0.55
    bench(g, h, 8.348, 3.257)
    const axis = lateral(g)
    screw(axis, iron, 0, y + r + R, 0, r - 1.16 * m, r + 0.667 * m, PI * m, 6.353, {
      h: bore,
      phase: -PI / 2,
      root: steel,
      width: 0.24,
      top: 0.069,
    })
    for (const x of [-3.608, 3.608]) bearing(g, x, y + r + R, h)
    pin(axis, 0, y + r + R, -3.991, 3.991)
    const p = group(g)
    const w = gear(p, 0, y, 0, n, m, orange, {
      add: 0.739,
      width: 0.189,
      d: 0.341,
      helix: (0.34 * m) / (2 * R * r),
    })
    post(p, 0, y, h + 0.353, -0.702, 0.291)
    box(p, dark, 0, h + 0.263, -0.413, 2.251, 0.19, 1.382)
    box(g, iron, 0, h + 0.081, -0.413, 6.266, 0.159, 1.575)
    return {
      move(t) {
        const a = ((k * PI) / n) * sin(t)
        p.position.x = R * a
        w.rotation.z = PI / 2 + PI / n + a
      },
      labels: [tag('固定螺杆', axis, 0, y + r + R, 1.372), tag('移动座', p, -0.868, h + 0.288, 0.286, -1)],
      metric: '单程移动 ' + round(PI * m * k),
    }
  }
)

const copying = model(
  109,
  '螺旋',
  '螺纹仿形进给',
  '丝杠与齿轮 → 螺距复制',
  '左侧丝杠移动刀架，齿轮同时带动右侧工件。刀架走多远，工件转多少圈，决定了新螺纹的螺距。',
  '让右轮的齿数增加，相同步距下工件转得更慢，加工出的螺距就会更大。这里展示切削点的相对运动，略去材料去除和空回间隙。',
  [range('母丝杠螺距', 0.23, 0.49, 0.01, 0.34), range('工件轮齿数', 16, 32, 2, 24, ' 齿')],
  (g, [p, N]) => {
    const n = 20,
      D = 2.162,
      x = D / 2,
      h = -2.818
    bench(g, h, 6.135, 3.839)
    const axis = gearbox(g)
    for (const u of [-x, x]) {
      pin(axis, u, 0, h, 2.469, 0.097)
      ring(axis, paint, u, 0, h + 0.264, 0.296, bore, 0.52)
      box(g, iron, u, -0.148, -1.675, 0.212, 5.34, 0.203)
      box(g, dark, u, 2.276, -0.861, 0.269, 0.254, 1.814)
    }
    const L = gear(axis, -x, 0, -1.946, n, (2 * D) / (n + N), orange, { d: 0.326 })
    const R = gear(axis, x, 0, -1.946, N, (2 * D) / (n + N), iron, { d: 0.326 })
    const a = screw(axis, steel, -x, 0, 0.28, 0.178, 0.28, p, 3.659, { h: bore })
    const b = screw(axis, brass, x, 0, 0.28, 0.264, 0.323, (p * N) / n, 3.659, { h: bore, hand: -1 })
    const C = nut(axis, dark, -x, 0, 0.28, 0.178, 0.28, p, 0.604, { outer: 0.504 })
    box(C, iron, 0.92, 0, 0, 1.07, 0.364, 0.402)
    box(C, orange, 1.623, 0, 0, 0.41, 0.126, 0.094)
    return {
      move(t) {
        a.rotation.z = L.rotation.z = TAU * 2.341 * sin(t)
        R.rotation.z = meshAngle(L.rotation.z, n, N)
        b.rotation.z = (-L.rotation.z * n) / N
        C.position.z = 0.28 - (p * L.rotation.z) / TAU
      },
      labels: [tag('母丝杠', a, 0.201, 0, 0.711, -1), tag('进给刀架', C, 1.207, 0, 0.196)],
      metric: '复制螺距 ' + round((p * N) / n, 3),
    }
  }
)

const split = model(
  110,
  '螺旋',
  '双向半螺母排线器',
  '连续旋转 → 换向进给',
  '一根轴上分别加工左旋和右旋螺纹，滑杆上的两个半螺母轮流进入螺纹槽。',
  '一个半螺母松开，另一个接上，滑杆便改变方向。演示把剖开的半螺母用带嵌齿的滑靴表示，行程端点设有短暂停顿用于切换。',
  [range('左右螺距', 0.256, 0.456, 0.005, 0.336), range('单程圈数', 1, 3, 1, 2, ' 圈')],
  (g, [p, n]) => {
    const h = -1.999,
      r = 0.442,
      X = 1.563
    bench(g, h, 8.227, 3.326)
    const axis = lateral(g)
    for (const x of [-3.587, 3.587]) bearing(g, x, 0, h)
    pin(axis, 0, 0, -3.943, 3.943)
    const slide = group(g)
    rodX(slide, bright, 0, 0, 1.04, 0.102, 7.742)
    const halves = [-1, 1].map(i => {
      const spindle = screw(axis, i > 0 ? steel : iron, 0, 0, i * X, 0.321, r, p, 2.65, { hand: i, h: bore })
      const shoe = group(slide, i * X)
      box(shoe, orange, 0, 0, 0.484, 0.373, 0.291, 0.912)
      box(shoe, brass, 0, -i * 0.194, 0, 0.046, 0.221, 0.102)
      box(slide, dark, i * X, i * 0.548, 1.004, 0.197, 0.819, 0.113)
      ring(slide, dark, i * X, 0, 1.04, 0.193, 0.11, 0.302).rotation.y = PI / 2
      ring(g, dark, i * 2.854, 0, 1.04, 0.227, 0.122, 0.253).rotation.y = PI / 2
      box(g, paint, i * 2.854, -1.074, 1.04, 0.297, 1.848, 0.266)
      return { shoe, spindle, i }
    })
    return {
      move(t) {
        const f = mod(t) / PI,
          dir = f < 1 ? -1 : 1,
          s = f % 1,
          v = clampPhase((s - 0.081) / 0.838)
        const step = dir * n * (0.5 - v)
        slide.position.x = step * p
        for (const { shoe, spindle, i } of halves) {
          spindle.rotation.z = TAU * n * (v - 0.5) - (i * PI) / 2
          const engaged = i === dir ? Math.min(1, s / 0.081, (1 - s) / 0.081) : 0
          shoe.position.y = i * (0.901 - 0.211 * engaged)
        }
      },
      labels: [
        tag('左旋段', halves[0].spindle, 0, 0.435, 0, -1),
        tag('右旋段', halves[1].spindle, 0, 0.435, 0),
      ],
      metric: '换向行程 ' + round(p * n, 3),
    }
  }
)
function clampPhase(x) {
  return max(0, min(1, x))
}

const feed = model(
  [195, 207],
  '螺旋',
  '蜗杆双辊送料',
  '单轴旋转 → 双辊对转',
  '一根轴带动两只蜗轮反向旋转，使两个送料辊相向的表面沿同一方向移动。',
  '比较共用蜗杆和分段蜗杆。图 195 把两只蜗轮安排在同一段螺纹的上下两侧，图 207 把两个啮合点沿轴向分开。沿辊轴观察，注意两只轮的转向。',
  [range('蜗轮齿数', 16, 26, 2, 20, ' 齿'), pick('布置', ['单段', '双段'])],
  (g, [n, k]) => {
    const R = 0.934,
      m = (2 * R) / n,
      r = 0.362,
      y = R + r,
      h = -3.379
    bench(g, h, 7.701, 3.894)
    const axis = lateral(g)
    pin(axis, 0, 0, -3.486, 3.486)
    for (const x of [-3.096, 3.096]) bearing(g, x, 0, h)
    const u = k ? 1.266 : 0
    const set = [1, -1].map(i => {
      const wheel = gear(g, u * i, y * i, 0, n, m, iron, {
        d: 0.326,
        width: 0.177,
        add: 0.685,
        helix: (0.325 * m) / (2 * r * R),
      })
      const worm =
        i === 1 || k
          ? screw(axis, orange, 0, 0, i * u, r - 1.173 * m, r + 0.655 * m, PI * m, k ? 1.813 : 3.718, {
              h: bore,
              phase: (i * PI) / 2,
              width: 0.229,
              top: 0.063,
            })
          : null
      post(g, u * i, y * i, h, i > 0 ? -1.497 : -0.866, 1.622)
      pulley(wheel, 0, 0, 1.042, k ? 1.788 : y - 0.012, i > 0 ? brass : steel, 0.832, 6)
      ring(wheel, dark, 0, 0, 0.444, 0.194, bore, 0.462)
      return { wheel, worm, i }
    })
    return {
      move(t) {
        for (const { i, wheel, worm } of set) {
          if (worm) worm.rotation.z = t
          wheel.rotation.z = (-i * PI) / 2 + (i > 0 || k ? PI / n : 0) - (t * i) / n
        }
      },
      labels: [tag('主动蜗杆', axis, 0, 0, -2.11, -1), tag('送料辊', set[0].wheel, 0, 0, 1.593)],
      metric: '减速比 ' + n + ' ∶ 1',
    }
  },
  { aliases: { 195: '单蜗杆双辊送料', 207: '双蜗杆送料' }, presets: { 207: [20, 1] } }
)

const linear = model(
  275,
  '螺旋',
  '蜗杆直线齿条',
  '螺旋转动 → 直线输出',
  '把蜗轮展开成直齿条，螺纹的推进便直接带来平移。',
  '蜗杆每转一周，单头螺纹将齿条推过一个齿距。选择双头螺纹，同样转数下的位移加倍。到达行程端部后反转。',
  [range('轴向齿距', 0.288, 0.461, 0.001, 0.362), range('螺纹头数', 1, 2, 1, 1, ' 头')],
  (g, [p, k]) => {
    const r = 0.561,
      m = p / PI,
      h = -1.603
    bench(g, h, 8.069, 2.713)
    const axis = lateral(g)
    for (const x of [-3.484, 3.484]) bearing(g, x, 0, h)
    pin(axis, 0, 0, -3.893, 3.893)
    const spindle = screw(axis, orange, 0, 0, 0, r - 1.19 * m, r + 0.687 * m, p, 1.987, {
      phase: -PI / 2,
      h: bore,
      width: 0.217,
      top: 0.056,
      starts: k,
    })
    const row = rack(g, 0, -r, 0, 10, m, steel, 0.132, 0.288)
    box(row, iron, 0, -0.469, 0, 10 * p, 0.144, 0.469)
    box(g, paint, 0, h + 0.239, 0, 5.123, 0.479, 0.768)
    return {
      move(t) {
        spindle.rotation.z = TAU * sin(t) * 0.809
        row.position.x = (-k * p * spindle.rotation.z) / TAU
      },
      labels: [tag('蜗杆', spindle, 0, 0.572, 0, -1), tag('齿条', row, 0.866, -0.261, 0.085, 1, 1)],
      metric: '每圈移动 ' + round(k * p, 3),
    }
  }
)
export default [travel, copying, split, feed, linear]
