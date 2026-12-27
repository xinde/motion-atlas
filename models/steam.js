import {
  T,
  polygon,
  PI,
  TAU,
  cos,
  sin,
  tan,
  sqrt,
  xy,
  face,
  place,
  group,
  bench,
  post,
  pin,
  arm,
  pulley,
  ring,
  sector,
  disc,
  box,
  ball,
  mesh,
  bore,
  model,
  range,
  pick,
  round,
  tag,
  steel,
  orange,
  brass,
  dark,
  iron,
  bright,
  paint,
  deg,
} from '../lib/solid.js'
import { cylinder, piston, mountCylinder } from '../lib/cylinder.js'
import { connecting } from '../lib/linkage.js'
import { rack, profile } from '../lib/gears.js'
import { cord } from '../lib/bands.js'

const rackBeam = model(
  [334, 342],
  '活塞',
  '弧头摇梁泵',
  '摇梁摆动 → 活塞升降',
  '弧形端部随摇梁摆动，推动齿条或牵引吊链。活塞杆在整个行程中都沿竖直方向移动。',
  '图 334 借背面滚轮保持齿条与扇齿啮合，342 采用圆弧链头。端部的节圆或绕链圆弧与摇梁支点同心，所以杆端位移正比于摆角。只展示传动部分，省略蒸汽和冷凝过程。',
  [pick('端部形式', ['扇齿与齿条', '弧头与吊链']), range('摇梁摆角', 6, 17, 1, 12, '°')],
  (g, [k, a]) => {
    const R = 2.534,
      n = 56,
      m = (2 * R) / n,
      x = 0.383,
      X = x - R,
      H = 0.952,
      S = R * a * deg,
      y = H - 3.936,
      h = y - S - 0.813
    bench(g, h, 7.498, 3.262)
    post(g, x, H, h, -0.921, 0.711)
    const lever = group(g, x, H, 0)
    const bar = arm(lever, steel, 4.586, 0.341, 0.194, 0.174, { holes: [[R, 0, bore]], flat: true })
    bar.position.x = -R
    const axisX = k ? X : X - 0.194
    const p = piston(g, axisX, y, 0, 0.527, k ? 2.269 : 2.239)
    cylinder(g, axisX, y, 0, 0.527, 2 * S)
    mountCylinder(g, axisX, y, 0, h, 2 * S)
    let roll, chain
    if (k) {
      sector(lever, iron, 0, 0, 0, R - 0.053, R - 0.265, PI - 0.815, PI + 0.815, 0.363)
      chain = cord(g, brass, 0.038, 86)
      box(lever, dark, -R + 0.149, 0, 0.219, 0.189, 0.359, 0.141)
      ball(p, brass, 0, 2.303, 0, 0.119)
    } else {
      const outline = profile(n, m).filter(([x, y]) => x < 0 && Math.abs(Math.atan2(y, -x)) < 0.88)
      polygon(lever, iron, [...outline, [-0.37, 0]], 0, 0.293, [], 0)
      box(lever, dark, -1.213, 0, 0.185, 1.092, 0.23, 0.198)
      const row = rack(p, 0.194, 3.267, 0, 12, m, orange, 0.294, 0.185)
      row.rotation.z = -PI / 2
      row.position.y = 3.936
      post(g, X - 0.612, H, h, -0.701, 0.393, 0.104, 0.211)
      roll = pulley(g, X - 0.612, H, 0, 0.307, dark, 0.419, 0)
    }
    disc(bar, orange, 4.498, 0, 0, 0.205, 0.302)
    return {
      move(t) {
        const u = a * deg * sin(t)
        lever.rotation.z = u
        p.position.y = y - R * u
        if (roll) roll.rotation.z = (-u * R) / 0.307
        if (chain) {
          const len = 1.503 + R * u
          chain.setPath(v =>
            v < 0.5
              ? [X, H - (1 - 2 * v) * len, 0]
              : [x - R * cos((0.817 - u) * (2 * v - 1)), H + R * sin((0.817 - u) * (2 * v - 1)), 0]
          )
        }
      },
      labels: [tag('摇梁', bar, 3.496, 0, 0.091), tag('活塞', p, 0, 0, 0.543, -1, 1)],
      metric: '总行程 ' + round(2 * S),
    }
  },
  { aliases: { 334: '齿条摇梁', 342: '大气式链头摇梁泵' }, presets: { 342: [1, 14] } }
)

const table = model(
  346,
  '活塞',
  '台式蒸汽机',
  '横头升降 ⇄ 双侧曲柄',
  '气缸安装在台架上方，一对侧杆从横头两边绕过气缸，共同驱动下方曲轴。',
  '转到俯视图，可以看清两个侧杆分别在气缸的前后通过。两端曲柄相位相同，横头的导向决定了活塞杆的直线路径。',
  [range('曲柄半径', 0.432, 0.76, 0.004, 0.628), range('侧杆长度', 4.677, 5.677, 0.005, 5.002)],
  (g, [r, L]) => {
    const Y = -2.036,
      H = Y + L,
      C = H - 2.539,
      h = -3.259
    bench(g, h, 5.027, 4.258)
    post(g, 0, Y, h, -0.627, 1.301)
    pin(g, 0, Y, -1.292, -0.726, 0.104, -1)
    const housing = cylinder(g, 0, C, 0, 0.591, 2 * r)
    const ends = [-1, 1].map(i => {
      box(g, paint, i * 1.022, (h + C - r - 0.362) / 2, 0, 0.287, C - r - 0.362 - h, 0.551)
      box(g, dark, i * 1.021, (H + r + C) / 2, 0, 0.187, H + r - C + 0.826, 0.341)
      const crank = arm(g, orange, r, i * 1.123, 0.186, 0.181)
      pin(crank, r, 0, i === 1 ? -0.117 : -0.649, i === 1 ? 0.649 : 0.117)
      const rod = connecting(g, steel, L, i * 1.534)
      return { crank, rod }
    })
    box(g, dark, 0, C - r - 0.468, 0, 2.44, 0.223, 1.386)
    const head = piston(g, 0, H, 0, 0.591, H - C - 0.135)
    const cross = group(g)
    box(cross, iron, 0, 0, 0, 1.849, 0.24, 0.354)
    pin(cross, 0, 0, -1.712, 1.712)
    return {
      move(t) {
        const p = xy(0, Y, r, t),
          q = [0, p[1] + sqrt(L * L - p[0] ** 2)]
        head.position.y = C + q[1] - H
        place(cross, q)
        for (const { crank, rod } of ends) {
          place(crank, [0, Y], t)
          face(rod, p, q)
        }
      },
      labels: [tag('气缸', housing, 0.443, 0.143, 0.342, -1), tag('侧杆', ends[1].rod, L * 0.313, 0, 0.094)],
      metric: '行程 ' + round(2 * r),
    }
  }
)

const wobble = model(
  347,
  '活塞',
  '摆盘式发动机',
  '偏斜主轴 → 圆盘章动',
  '圆盘的中心固定，盘缘却依次抬起和落下，像硬币将要倒下时的摆动。',
  '两侧锥面给摆盘让出倾斜空间。这里用剖开的限位壳体和轴端曲柄展示章动，盘面上的圆点标示材料方向。未模拟蒸汽分配和密封。',
  [range('章动角', 8, 23, 1, 16, '°'), range('盘半径', 1.319, 1.791, 0.002, 1.593)],
  (g, [angle, R]) => {
    const h = -2.266,
      a = angle * deg
    bench(g, h, 5.486, 3.252)
    const holder = group(g)
    holder.rotation.y = PI / 2
    const rotor = group(holder),
      disk = group(rotor)
    disk.rotation.y = a
    ball(disk, brass, 0, 0, 0, 0.356)
    const plate = ring(disk, orange, 0, 0, 0, R, 0.364, 0.213, 0.029)
    disc(plate, dark, R * 0.757, 0, 0.107, 0.092, 0.008)
    disc(disk, bright, 0, 0, 0, 0.092, 4.352)
    for (const i of [-1, 1]) {
      const shape = new T.LatheGeometry(
        [
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.156)),
          new T.Vector2(R + 0.169, i * ((R + 0.169) * tan(a) + 0.156)),
          new T.Vector2(R + 0.169, i * ((R + 0.169) * tan(a) + 0.257)),
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.257)),
          new T.Vector2(0.352, i * (0.352 * tan(a) + 0.156)),
        ],
        64,
        0.84 + PI / 2,
        TAU - 1.68
      )
      const cover = mesh(holder, shape, iron)
      cover.rotation.x = PI / 2
      cover.rotation.z = PI
      box(g, paint, i * ((R + 0.169) * tan(a) + 0.214), (h - R - 0.139) / 2, 0, 0.209, -h - R - 0.139, 0.443)
      const z = i * 2.176 * cos(a),
        r = 2.176 * sin(a)
      ring(rotor, dark, 0, 0, z, r + 0.194, r + 0.132, 0.153)
      ring(holder, steel, 0, 0, z, r + 0.304, r + 0.207, 0.157, 0.009)
      box(g, dark, z, (h - r - 0.274) / 2, 0, 0.126, -h - r - 0.274, 0.312)
      box(rotor, steel, i * (2.176 * sin(a) + 0.067), 0, i * 2.176 * cos(a), 0.21, 0.136, 0.166)
    }
    return {
      move(t) {
        rotor.rotation.z = t
        plate.rotation.z = -t
      },
      labels: [tag('摆盘', plate, 0, R * 0.85, 0.138, -1), tag('斜轴', disk, 0, 0, 1.97)],
      metric: '盘缘升程 ' + round(2 * R * sin(a)),
    }
  }
)
export default [rackBeam, table, wobble]
