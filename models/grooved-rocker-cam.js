import {
  PI,
  TAU,
  deg,
  cos,
  sin,
  xy,
  group,
  place,
  arm,
  ring,
  box,
  disc,
  bench,
  post,
  pin,
  bore,
  pulley,
  tag,
  model,
  range,
  pick,
  round,
  orange,
  steel,
  iron,
  dark,
  brass,
} from '../lib/solid.js'
import { groovedDisk } from '../lib/cam.js'
import { rotate } from '../lib/motion.js'

export default model({
  refs: [98, 281],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 摆动', '摆动 → 摆动'],
    purpose: ['往复驱动', '变速'],
    scene: ['自动化'],
    also: ['连杆'],
  },
  title: '闭槽摇杆机构',
  type: '连续旋转 → 变速摆动',
  desc: '滚销在闭合曲槽里运动。让曲槽跟着圆盘转，或让曲槽跟着摇杆摆，观察两种约束。',
  detail:
    '先规定摇杆的摆角随输入相位如何变化，再把销的位置换算到开槽件的局部坐标中，便得到封闭的槽线。这两种结构把销与槽分别安装在相反的零件上。',
  english: {
    title: 'Grooved rocker cam',
    summary:
      'A roller pin travels in a closed groove. Compare a groove on the rotating disc with one on the rocking arm.',
    detail:
      'First specify the rocker angle at each input phase. Then express each pin position in the coordinates of the grooved part. The resulting path defines the closed groove. Switching layouts swaps which part carries the pin and which carries the groove.',
    aliases: { 98: 'Slotted rocker', 281: 'Grooved disc rocker' },
  },
  controls: [
    pick('开槽件', ['摇杆', '圆盘']),
    range('摆动半角', 5, 13, 1, 9, '°'),
    range('每圈摆动', 1, 2, 1, 1, ' 次'),
  ],
  aliases: { 98: '槽形摆臂', 281: '盘形槽凸轮摇杆' },
  presets: { 281: [1, 10, 1] },
  angle: 66,
  build(g, [mode, a, n]) {
    const x = -0.658,
      q = 0.093,
      D = 2.216,
      R = 0.981,
      h = -2.489
    bench(g, h, 6.748, 3.282)
    const theta = t => (deg * a * sin(t * n)) / n
    const from = t => (mode ? [1.189 + 1.832 * sin(theta(t)), 2.014 - 1.832 * cos(theta(t))] : xy(0, 0, R, t))
    const transform = (p, u) => {
      const [x, y] = rotate([p[0] - D, p[1]], u)
      return [x + D, y]
    }
    const points = Array.from({ length: 480 }, (_, i) => {
      const u = (i * TAU) / 480
      return mode ? rotate(from(-u), u) : transform(from(u), -theta(u))
    })
    post(g, x, 0, h, -1.211, mode ? 0.313 : -0.417)
    if (mode) post(g, x + 1.189, 2.014, h, -1.237, 0.911)
    else post(g, x + D, 0, h, -0.944, 0.961)
    const slotted = groovedDisk(g, x, 0, mode ? 0 : 0.164, mode ? 2.01 : 1.652, points, q + 0.016, 0.269)
    const drive = group(g, x, 0, 0)
    let lever
    if (mode) {
      lever = arm(g, steel, 3.324, 0.566, 0.197, 0.176, {
        holes: [
          [0, 0, bore],
          [1.832, 0, 0.076],
        ],
      })
      lever.position.set(x + 1.189, 2.014, 0.566)
      pin(lever, 1.832, 0, -0.685, 0.148, 0.066)
      ring(lever, brass, 1.832, 0, -0.566, q, 0.071, 0.218, 0.004)
      disc(lever, orange, 3.302, 0, 0, 0.198, 0.289)
    } else {
      const cap = slotted.children[2]
      slotted.remove(cap)
      cap.geometry.dispose()
      // A narrow bridge retains the captive island while leaving the path visible.
      box(slotted, steel, 0.798, 0, 0.219, 1.567, 0.146, 0.154, 0.022)
      disc(slotted, brass, 1.521, 0, 0.314, 0.058, 0.037)
      pulley(drive, 0, 0, -0.721, 1.332, orange, 0.311, 5)
      pin(drive, R, 0, -0.568, 0.282, 0.076, 0)
      ring(drive, brass, R, 0, 0.133, q, 0.081, 0.282, 0.003)
      lever = arm(slotted, steel, D - 1.183, 0.552, 0.208, 0.185, { holes: [[D - 1.183, 0, bore]] })
      lever.position.x = 1.183
      box(slotted, iron, 1.36, 0, 0.213, 0.237, 0.224, 0.331)
      ring(slotted, dark, 0, 0, 0.165, 0.166, bore, 0.062, 0.009)
    }
    return {
      move(t) {
        if (mode) {
          slotted.rotation.z = t
          lever.rotation.z = theta(t) - PI / 2
        } else {
          drive.rotation.z = t
          const p = transform([0, 0], theta(t))
          place(slotted, [x + p[0], p[1]], theta(t))
        }
      },
      labels: [
        tag('闭合槽', slotted, -0.821, 0.911, 0.137, -1),
        tag('摇杆', lever, mode ? 2.97 : 0.681, 0, 0.124),
      ],
      metric: '总摆角 ' + round((a * 2) / n) + '°',
    }
  },
})
