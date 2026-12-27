import {
  PI,
  teal,
  TAU,
  sin,
  cos,
  sqrt,
  acos,
  mod,
  clamp,
  smooth,
  dist,
  angle,
  xy,
  face,
  place,
  range,
  model,
  group,
  post,
  bench,
  slotted,
  arm,
  pin,
  pulley,
  ring,
  box,
  polygon,
  guide,
  tag,
  steel,
  dark,
  iron,
  orange,
  brass,
  paint,
} from '../lib/solid.js'
import { groovedDisk, polar } from '../lib/cam.js'
import { connecting, crankDisk } from '../lib/linkage.js'

const shuttle = model(
  397,
  '凸轮',
  '间歇摆梭机构',
  '连续回转 → 停歇往复',
  '曲柄滚销沿摆臂中的弯槽运动。轮子仍在旋转时，摆臂的上端会出现短暂停歇。',
  '先给定梭杆在行程两端的停留时间，再按相对运动求出弯槽轮廓。试着增加停歇比例，观察留给实际移动的时间怎样缩短。',
  [range('停歇比例', 10, 26, 1, 17, '%'), range('摆动幅度', 0.058, 0.149, 0.001, 0.11, ' rad')],
  (g, [v, a]) => {
    const h = -2.926,
      C = [0, 0],
      B = [0, -2.017],
      H = 4.113,
      x = 2.276,
      D = v / 100
    bench(g, h, 7.087, 3.65)
    const drive = crankDisk(g, C, 1.183, h, -0.607, 1.028, 1.502)
    post(g, ...B, h, -0.376, 1.11)
    const law = t => a * (2 * smooth(clamp((acos(cos(t)) / PI - D / 2) / (1 - D), 0, 1)) - 1)
    const points = Array.from({ length: 394 }, (_, i) => {
      const u = (TAU * i) / 394,
        Q = xy(...C, 1.183, u),
        phi = law(u)
      const local = xy(...B, dist(B, Q), angle(B, Q) - phi)
      return local
    })
    const armRoot = group(g, ...B, 0)
    const plate = groovedDisk(armRoot, 0, 2.017, 0.193, 1.754, points, 0.124, 0.23)
    const lid = plate.children[2]
    plate.remove(lid)
    lid.geometry.dispose()
    box(plate, steel, 0, 0, 0.418, 0.221, 3.231, 0.148)
    box(plate, iron, 0, 0, 0.248, 0.372, 0.571, 0.246)
    for (const i of [-1, 1]) box(plate, dark, 0, i * 1.581, 0.243, 0.197, 0.176, 0.251)
    const handle = connecting(armRoot, iron, H, 0.811, 0.18, { flat: true })
    handle.rotation.z = PI / 2
    pin(handle, H, 0, -0.127, 0.506)
    const rod = connecting(g, steel, x, 1.142)
    const head = group(g)
    box(head, orange, -0.591, 0, 0.911, 2.014, 0.267, 0.282)
    pin(head, 0, 0, 0.99, 1.294)
    box(g, dark, -2.427, 1.734, 0.822, 3.044, 0.281, 0.445)
    box(g, paint, -3.162, -0.532, 0.917, 0.316, 4.793, 0.426)
    return {
      move(t) {
        const u = law(t),
          p = xy(...B, H, u + PI / 2),
          q = [p[0] - sqrt(x * x - (p[1] - 2.094) ** 2), 2.094]
        drive.rotation.z = t
        armRoot.rotation.z = u
        face(rod, p, q)
        place(head, q)
      },
      labels: [tag('梭杆', head, -0.654, 0, 1.144, -1), tag('弯槽', plate, 1.371, 0, 0.124)],
    }
  }
)

const camCrank = model(
  398,
  '凸轮',
  '三瓣槽轮曲柄',
  '连续旋转 → 间歇回转',
  '三瓣槽迫使滑杆往返推拉小曲柄。槽内特意留出的圆弧段会让输出轴短暂停转。',
  '滑杆位置由曲柄端点和定长连杆共同决定。将这种位移规律转换为极坐标后，就得到主动轮上的闭合槽。停歇时，滚子到轮心的距离不变。',
  [range('停歇占比', 9, 25, 1, 16, '%'), range('输出偏心距', 0.167, 0.299, 0.003, 0.23)],
  (g, [v, r]) => {
    const x = -1.916,
      X = 2.011,
      h = -2.19,
      R = 1.331,
      L = X - x - R,
      portion = v / 100
    const law = t => {
      const f = (3 * t) / TAU
      return TAU * (Math.floor(f) + clamp((mod(f, 1) - portion / 2) / (1 - portion), 0, 1))
    }
    const position = t => X + r * cos(law(t)) - sqrt(L * L - (r * sin(law(t))) ** 2)
    bench(g, h, 7.716, 3.291)
    post(g, x, 0, h, -0.914, 0.283)
    post(g, X, 0, h, -0.839, 0.104)
    const pts = polar(t => position(-t) - x, 512)
    const drive = groovedDisk(g, x, 0, 0, 1.973, pts, 0.087)
    const wheel = pulley(g, X, 0, -0.158, 0.963, iron, 0.371)
    const lever = arm(wheel, orange, r, 0.553, 0.114, 0.112, { holes: [], flat: true })
    const rod = connecting(g, steel, L, 0.662, 0.155, {
      bush: false,
      holes: [
        [0, 0, 0.079],
        [L, 0, 0.087],
      ],
    })
    pin(lever, r, 0, -0.181, 0.383, 0.068)
    const p = pin(g, 0, 0, -0.111, 0.778, 0.066)
    guide(g, 0.584, 0, 0.662, 0.542, 0.822, 0.297)
    box(g, dark, 0.584, h * 0.5 - 0.252, 0.662, 0.379, -h - 0.505, 0.368)
    return {
      move(t) {
        const a = law(t),
          b = [position(t), 0]
        drive.rotation.z = t
        wheel.rotation.z = a
        face(rod, b, xy(X, 0, r, a))
        place(p, b)
      },
      labels: [tag('三瓣槽', drive, -1.112, 0.473, 0.176, -1), tag('输出曲柄', lever, r, 0, 0.396)],
      metric: '每圈输出 3 圈',
    }
  }
)

const feed = model(
  400,
  '凸轮',
  '缝纫机四动送料',
  '双偏心 → 封闭送料轨迹',
  '齿条露出针板后向前送布，随后沉入针板，在下方返回。两个方向的运动有相位差。',
  '原图用弹簧和凸轮控制上下、前后两部分。本例以同一根偏心销在两条正交槽中的投影展示两个分量，两者相位相差四分之一圈。青色水平杆代表针板工作面，送料齿从板中间的开口伸出。',
  [range('偏心半径', 0.27, 0.533, 0.001, 0.39), range('送料齿数', 4, 10, 1, 8, ' 齿')],
  (g, [s, n]) => {
    const y = -0.393,
      floor = -2.318
    bench(g, floor, 6.914, 3.884)
    post(g, 0, y, floor, -1.481, -0.626)
    const drive = pulley(g, 0, y, -0.89, 1.006, iron, 0.342, 5)
    const vertical = group(g),
      bar = group(g)
    const a = slotted(vertical, iron, 2.989, -0.296, 0.228, 0.145, 0.196, 2.79, 0.126, [])
    place(a, [-1.494, 0])
    const b = slotted(bar, steel, 1.591, 0.482, 0.189, 0.165, 0.132, 1.46, 0.098, [])
    place(b, [0, -0.796], PI / 2)
    pin(drive, s, 0, 0.169, 1.718, 0.081, 0)
    for (const i of [-1, 1]) {
      box(g, paint, i * 1.926, -0.604, -0.291, 0.259, 3.441, 0.336)
      box(g, steel, i * 1.834, -0.419, -0.291, 0.197, 2.236, 0.351)
    }
    const teeth = group(g)
    for (let j = 0; j < n; j++) {
      const X = (j - (n - 1) / 2) * 0.185
      polygon(
        teeth,
        orange,
        [
          [X - 0.083, 1.342],
          [X + 0.073, 1.342],
          [X + 0.082, 1.578],
        ],
        0.972,
        0.198,
        [],
        0.005
      )
    }
    box(teeth, iron, 0, 1.244, 0.972, 1.957, 0.247, 0.262)
    box(teeth, dark, 0, 0.653, 0.971, 0.242, 1.033, 0.246)
    ring(teeth, brass, 0, 0, 0.926, 0.174, 0.09, 0.181, 0.011)
    box(teeth, iron, 0, 0.247, 0.964, 0.226, 0.205, 0.153)
    for (const i of [-1, 1]) {
      box(g, teal, i * 2.324, 1.021, 0.971, 1.516, 0.118, 0.972)
      box(g, dark, i * 2.664, -0.634, 0.935, 0.248, 3.331, 0.476)
    }
    return {
      move(t) {
        drive.rotation.z = t
        const X = s * cos(t),
          Y = y + s * sin(t)
        place(teeth, [X, Y])
        place(vertical, [0, Y])
        place(bar, [X, y])
      },
      labels: [tag('送料齿', teeth, 0.529, 1.412, 1.057), tag('偏心轮', drive, -0.671, -0.332, 0.244, -1)],
    }
  },
  { keywords: '四运动 送布牙' }
)
export default [shuttle, camCrank, feed]
