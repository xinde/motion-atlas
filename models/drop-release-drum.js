import {
  PI,
  TAU,
  deg,
  cos,
  mod,
  min,
  asin,
  smooth,
  clamp,
  xy,
  range,
  model,
  group,
  bench,
  post,
  pin,
  place,
  arm,
  bore,
  ring,
  rodY,
  box,
  disc,
  tag,
  steel,
  brass,
  orange,
  iron,
  dark,
  bright,
} from '../lib/solid.js'

export default model({
  refs: [86],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['升降', '泵送'],
    scene: ['供水与灌溉', '泵与压缩机'],
  },
  title: '脱钩回落卷筒',
  type: '旋转运动 → 往复提水',
  desc: '驱动销带着卷筒收绳。到达止挡，挂钩松开，泵杆把卷筒拉回原位。',
  detail:
    '让驱动销转到上方，注意挂钩在止挡处如何抬起。卷筒随即反转放绳。此处用规定的回程表示泵杆和水的重力作用。',
  english: {
    title: 'Drop-release drum',
    summary:
      'A drive pin winds rope onto the drum. At the stop the hook releases, letting the pump rod pull the drum back.',
    detail:
      'Move the pin to the top and watch the stop lift the hook. The drum then reverses and pays out rope. A prescribed return stroke represents the weight of the pump rod and water.',
  },
  controls: [range('卷筒半径', 0.78, 1.22, 0.01, 0.98), range('牵引角', 88, 168, 1, 128, '°')],
  angle: 48,
  build(g, [r, a]) {
    const x = -0.586,
      y = 0.493,
      A = a * deg,
      travel = (r + 0.052) * A,
      hi = y - 0.947,
      h = hi - 2 * travel - 1.064
    bench(g, h, 6.974, 3.49)
    post(g, x, y, h, -0.961, 1.152)
    const drum = group(g, x, y, 0)
    ring(drum, steel, 0, 0, 0, r, bore, 0.474)
    ring(drum, dark, 0, 0, 0.261, r + 0.071, bore, 0.05)
    const claw = arm(drum, brass, r * 0.239 + 0.268, 0.453, 0.136, 0.172, {
      holes: [[0, 0, 0.088]],
      bush: false,
      flat: true,
    })
    pin(drum, r * 0.761, 0, 0.272, 0.577, 0.076)
    const drive = arm(g, orange, r + 0.268, 0.844, 0.188, 0.172, { bush: false })
    drive.position.set(x, y, 0.844)
    pin(drive, r + 0.268, 0, -0.484, 0.157, 0.089)
    const fixed = xy(x, y, r * 1.202, A - 0.491)
    box(g, dark, fixed[0], (h + fixed[1]) / 2, 1.312, 0.212, fixed[1] - h, 0.231)
    disc(g, steel, ...fixed, 1.196, 0.129, 0.223)
    const mass = group(g, x + r + 0.052, 0, 0)
    box(mass, dark, 0.406, 0, 0, 1.116, 0.23, 0.386)
    rodY(mass, bright, 0.882, -(travel + 0.83) / 2, 0, 0.101, travel + 0.83)
    const string = rodY(g, brass, x + r + 0.052, 0, 0, 0.041, 1)
    const s = group(g, x + r + 0.936, h + 0.364 + travel * 0.5, 0)
    ring(s, iron, 0, 0, 0, 0.338, 0.125, travel + 0.721, 0.016).rotation.x = PI / 2
    return {
      move(t) {
        const u = mod(t),
          phi = u < A ? u : (A * (1 + cos(PI * min(1, ((u - A) / (TAU - A)) * 1.28)))) / 2
        drive.rotation.z = u - 0.491
        drum.rotation.z = phi - 0.491
        const closed = asin(0.231 / (r * 0.239 + 0.268))
        const open = smooth(clamp(min((u - A) / 0.093, (TAU - u) / 0.338), 0, 1))
        place(claw, [r * 0.761, 0], closed + open * (1.481 - closed))
        mass.position.y = hi + (r + 0.052) * (phi - A)
        const top = y
        string.scale.z = top - mass.position.y - 0.12
        string.position.y = top - string.scale.z * 0.5
      },
      labels: [tag('挂钩', claw, 0.244, 0, 0.131, -1), tag('泵杆', mass, 0.882, -0.277, 0.107)],
      metric: '每圈提放 1 次',
    }
  },
})
