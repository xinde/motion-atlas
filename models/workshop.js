import {
  PI,
  TAU,
  cos,
  sin,
  abs,
  mod,
  floor,
  round,
  model,
  pick,
  range,
  tag,
  bench,
  post,
  group,
  ring,
  disc,
  rodY,
  box,
  pin,
  arm,
  turned,
  pulley,
  bore,
  orange,
  steel,
  brass,
  dark,
  paint,
  iron,
  bright,
  rope,
} from '../lib/solid.js'
import { connecting, rail } from '../lib/linkage.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { ratchet, ratchetPawl } from '../lib/ratchet.js'
import { band, cord, routing } from '../lib/bands.js'

const fusee = model(
  358,
  '带传动',
  '锥鼓牵引滑台',
  '等角转动 → 可变进给',
  '同样转过一个角度，在锥鼓粗端能卷入更多绳索，因而滑台移动得更远。',
  '调节绕绳位置，比较绳速和滑台行程。示例用沿轴向选定的一个工作截面表示局部卷绕半径，避免把绕绳的轴向移动与牵引行程混在一起。',
  [range('绕绳位置', 0, 100, 1, 48, '%'), range('转动半角', 29, 79, 1, 54, '°')],
  (g, [v, a]) => {
    const h = -2.202,
      x = -2.514,
      X = 2.393,
      R = 0.436 + v * 0.007,
      r = R + 0.054,
      y = 0.181
    bench(g, h, 8.336, 4.771)
    post(g, x, y, h, -1.861, 1.773)
    post(g, X, y, h, -1.866, 1.729)
    const drum = group(g, x, y),
      z = (v / 50 - 1) * 1.16
    turned(drum, orange, 0, 0, 0, [
      [-1.356, 0.375],
      [1.354, 1.197],
    ])
    const end = pulley(g, X, y, z, 0.569, iron, 0.27, 4)
    const path = routing([
      [x, y, r],
      [X, y, 0.622],
    ])
    const line = cord(g, rope, 0.042, 288, 10, true)
    line.setPath(u => [...path.point(path.L * u), z])
    rail(g, h, 0.104, 5.548, 1.693)
    const pad = group(g)
    box(pad, iron, 0, h + 0.487, 1.696, 1.146, 0.351, 0.816)

    const bracket = rodY(pad, dark, 0, 0, 1.765, 0.093, 1)
    const grip = disc(pad, brass, 0, 0, 0, 0.091, 1)
    const low = path.parts[1]
    return {
      move(t) {
        const angle = ((a * PI) / 180) * sin(t),
          q = low.point(0.46 + (angle * r) / low.length)
        drum.rotation.z = angle
        end.rotation.z = (angle * r) / 0.622
        pad.position.x = q[0]
        bracket.scale.z = q[1] - 0.099 - (h + 0.669)
        bracket.position.y = (q[1] - 0.099 + h + 0.669) / 2
        grip.scale.z = 1.731 - z - 0.067
        grip.position.set(0, q[1], (1.731 + z + 0.067) / 2)
      },
      labels: [tag('锥鼓', drum, -0.65, 0.31, 0.969, -1), tag('滑台', pad, 0, h + 0.49, 2.141)],
      metric: '牵引行程 ' + round(((2 * a * PI) / 180) * r),
    }
  }
)

const winding = model(
  [360, 390],
  '棘轮',
  '摇梁绳轮传动',
  '往复输入 → 单向转动',
  '摇梁两端收放绳索，绳轮随之往复摆转。棘爪只在推进方向带动输出轮。',
  '图 360 用一组绳和棘轮，在一个方向工作。图 390 加上交叉带和第二组单向件，回程也能继续推动输出轮。切到端面比较两条传动路径。',
  [pick('棘轮组', ['单路', '开口带与交叉带']), range('单程齿数', 1, 4, 1, 2, ' 齿')],
  (g, [k, a]) => {
    const X = 1.858,
      x = -1.927,
      h = -1.972,
      R = 1.162,
      r = 0.793,
      n = 16,
      L = (a * TAU) / n
    bench(g, h, 7.842, 4.018)
    post(g, X, 0, h, -1.647, 1.737)
    post(g, x, 0, h, -1.556, 1.446)
    const rocker = pulley(g, x, 0, -0.753, R, iron, 0.314, 5)
    const lever = connecting(rocker, orange, 1.632, 1.973)
    lever.rotation.z = PI / 2
    disc(lever, brass, 1.632, 0, 0.122, 0.187, 0.334)
    const out = pulley(g, X, 0, -1.147, 1.548, iron, 0.232, 6)
    const set = Array.from({ length: k + 1 }, (_, i) => {
      const z = i ? 0.362 : -0.751
      if (i) pulley(rocker, 0, 0, 1.113, R, iron, 0.338, 5)
      const p = pulley(g, X, 0, z, r, brass, 0.318, 0)
      band(
        g,
        [
          [x, 0, R],
          [X, 0, i ? -r : r],
        ],
        z,
        0.19,
        0.048,
        i ? (j, u) => (j ? 1 : -1) * 0.188 * sin(PI * u) ** 2 : null
      )
      const w = ratchet(g, X, 0, z + 0.456, 0.823, n, steel, 0.192)
      const pawl = ratchetPawl(g, w, 0, orange, 0.033)
      arm(pawl, iron, 0.998, 0.286, 0.16, 0.118, { bush: false })
      return { p, w, pawl }
    })
    return {
      move(t) {
        const f = (1 - cos(t)) / 2,
          u = mod(t),
          v = (floor(t / TAU) * (1 + k) + (u < PI ? f : k ? 2 - f : 1)) * L
        rocker.rotation.z = (f * L * r) / R
        out.rotation.z = v
        set.forEach(({ p, w, pawl }, i) => {
          const a = (i ? -1 : 1) * f * L
          p.rotation.z = a
          w.rotation.z = v
          pawl.set(a, v)
        })
      },
      labels: [tag('摇臂', lever, 1.214, 0, 0.096, -1), tag('棘轮', set[k].w, 0, 0, 0.286)],
      metric: '每周期前进 ' + (k + 1) * a + ' 齿',
    }
  },
  { aliases: { 360: '摇梁棘轮绳鼓', 390: '双带棘轮整流' }, presets: { 390: [1, 2] } }
)

const pinClutch = model(
  361,
  '离合',
  '带轮拨销离合',
  '横移带轮 → 动力通断',
  '横向移动下带轮，把轮侧的拨销推到轴上拨销的路径内，两根销相抵才会传力。',
  '从俯视图对比销在接合与分离时所处的深度。皮带一直在转，分离时下带轮空转而轴端的输出臂保持静止。切换时省略重新对相的碰撞过程。',
  [pick('拨销位置', ['接合', '分离']), range('下轮半径', 0.784, 1.198, 0.003, 0.958)],
  (g, [k, R]) => {
    const h = -2.768,
      y = -1.086,
      Y = 1.383
    bench(g, h, 6.894, 3.75)
    for (const x of [-2.496, 2.496]) {
      bearing(g, x, y, h)
      bearing(g, x, Y, y + 0.254)
    }
    const ax = lateral(g)
    for (const v of [y, Y]) pin(ax, 0, v, -3.105, 3.141)
    const z = k ? -1.07 : -0.45
    const inWheel = pulley(ax, 0, Y, z, 0.809, orange, 0.49, 6)
    const idle = pulley(ax, 0, y, z, R, iron, 0.446, 5)
    band(
      ax,
      [
        [0, y, R],
        [0, Y, 0.809],
      ],
      z,
      0.312
    )
    disc(idle, brass, 0.555, 0, 0.43, 0.084, 0.441)
    const output = group(ax, 0, y, 0)
    arm(output, steel, 0.582, 0.511, 0.173, 0.13, { holes: [[0, 0, bore]], flat: true, bush: false })
    disc(output, orange, 0.555, 0, 0.294, 0.087, 0.383)
    pulley(output, 0, 0, 1.807, 1.255, iron, 0.266, 6)
    ring(output, bright, 0, 0, 1.053, 0.16, bore, 1.548)
    return {
      move(t) {
        inWheel.rotation.z = t
        idle.rotation.z = (t * 0.809) / R
        output.rotation.z = k ? 0 : idle.rotation.z + 0.315
      },
      labels: [tag('输入轮', inWheel, 0, 0, 0.361, -1), tag('输出轮', output, 0, 0, 2.014)],
      metric: k ? '带轮空转' : '传动已接合',
    }
  }
)

const skew = model(
  365,
  '摩擦',
  '斜辊送料',
  '对辊转动 → 螺旋进给',
  '两只滚轮从两边夹住棒材。把辊轴斜过来，接触处的速度就有了沿棒材轴线的分量。',
  '降低偏斜角，观察橙色标记沿轴向移动的距离。改变偏斜角的方向，沿轴进给也随之反向。本例把两滚轮对称倾斜，简化两侧接触速度的比较。',
  [range('辊轴偏角', -23, 23, 1, 14, '°'), range('棒材半径', 0.221, 0.557, 0.003, 0.365)],
  (g, [a, r]) => {
    const R = 0.471,
      h = -3.826
    bench(g, h, 6.242, 3.774)
    const v = (a * PI) / 180
    const shaft = group(g)
    rodY(shaft, bright, 0, 0, 0, r, 5.677)
    rodY(shaft, orange, 0, 1.856, 0, r + 0.048, 0.257)
    box(shaft, dark, 0, 1.848, r + 0.033, 0.083, 0.285, 0.055)
    const rolls = [-1, 1].map(i => {
      const seat = group(g, 0, 0, i * (R + r + 0.009))
      seat.rotation.z = i * v
      const axis = lateral(seat)
      const drive = pulley(axis, 0, 0, 0, R, i > 0 ? iron : orange, 4.187, 0)
      pin(axis, 0, 0, -2.812, 2.812)
      for (const j of [-1, 1]) {
        ring(axis, steel, 0, 0, j * 2.51, 0.265, bore, 0.342).rotation.y = 0
        const x = 2.519 * j * cos(v),
          y = 2.519 * j * i * sin(v)
        box(g, paint, x, (y + h - 0.166) / 2, seat.position.z, 0.227, y - h - 0.166, 0.373)
      }
      return drive
    })
    return {
      move(t) {
        const u = 3.717 * sin(t)
        rolls.forEach(o => (o.rotation.z = u))
        shaft.rotation.y = (u * R * cos(v)) / r
        shaft.position.y = R * sin(v) * u
      },
      labels: [tag('工件', shaft, 0, 1.881, r + 0.048), tag('斜辊', rolls[1], 0, 0.336, 1.656, -1, 1)],
      metric: '单程轴移 ' + round(abs(7.434 * R * sin(v)), 3),
    }
  }
)
export default [fusee, winding, pinClutch, skew]
