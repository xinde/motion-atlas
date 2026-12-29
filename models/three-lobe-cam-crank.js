import {
  TAU,
  sin,
  cos,
  sqrt,
  mod,
  clamp,
  xy,
  face,
  place,
  range,
  model,
  post,
  bench,
  arm,
  pin,
  pulley,
  box,
  guide,
  tag,
  steel,
  dark,
  iron,
  orange,
} from '../lib/solid.js'
import { groovedDisk, polar } from '../lib/cam.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [398],
  cat: '凸轮',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度'], scene: ['纺织与缝纫', '自动化'], also: ['间歇'] },
  title: '三瓣槽轮曲柄',
  type: '连续旋转 → 间歇回转',
  desc: '三瓣槽迫使滑杆往返推拉小曲柄。槽内特意留出的圆弧段会让输出轴短暂停转。',
  detail:
    '滑杆位置由曲柄端点和定长连杆共同决定。将这种位移规律转换为极坐标后，就得到主动轮上的闭合槽。停歇时，滚子到轮心的距离不变。',
  english: {
    title: 'Three-lobe cam crank',
    summary:
      'A three-lobed groove moves a slide that turns a small crank. Circular arcs in the groove pause the output.',
    detail:
      'The crankpin and a fixed-length connecting rod determine the position of the slide. Expressing this displacement in polar coordinates gives the closed groove on the drive wheel. During each dwell the roller stays at a constant radius.',
  },
  controls: [range('停歇占比', 9, 25, 1, 16, '%'), range('输出偏心距', 0.167, 0.299, 0.003, 0.23)],

  build(g, [v, r]) {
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
  },
})
