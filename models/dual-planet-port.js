import {
  model,
  range,
  group,
  pin,
  iron,
  orange,
  teal,
  steel,
  ring,
  disc,
  brass,
  PI,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { gear, annulus } from '../lib/gears.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 79,
  classicTopic: 8,
  cat: '轮系',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速', '运动合成'], scene: ['教学演示', '工业传动'] },
  title: '双层共架行星输出',
  type: '旋转 → 旋转',
  desc: '两层行星传动共用一个转臂，从转臂和前齿圈同时取出旋转。',
  detail: '后级固定齿圈，前级固定太阳轮。共架角速度把两级联系起来，内外两排齿轮分层观察。',
  tryIt: [
    '固定后级齿数，观察改变前级后输出杆速度是否改变。',
    'Keep the rear stage fixed. Does changing the front affect carrier speed?',
  ],
  reading: [
    {
      label: 'Artobolevsky № 2889 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19600023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Two-output planetary relay',
    summary: 'A shared carrier provides two speeds at the carrier and the front ring.',
    detail: 'The rear ring and front sun are grounded. Carrier speed couples the two stages.',
    keywords: '',
  },
  keywords: 'A2889 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('前太阳轮齿数', 16, 28, 2, 22), range('后太阳轮齿数', 16, 28, 2, 20)],
  build(g, [a, b]) {
    panel(g, 5, 4.92, 2.66)
    const carrier = group(g),
      arms = [],
      gears = [],
      n = 16,
      m = 0.066
    pin(g, 0, 0, 0, 1.078, 0.062)
    for (const [i, z] of [b, a].entries()) {
      const h = 0.24 + 0.69 * i,
        R = ((z + 2 * n) * m) / 2,
        d = ((z + n) * m) / 2
      const s = gear(g, 0, 0, h, z, m, i ? iron : orange, { d: 0.22, h: 0.075, detail: false })
      const r = annulus(g, 0, 0, h, z + 2 * n, m, i ? teal : steel, { rim: 0.21, d: 0.21, detail: false })
      if (!i) ring(g, iron, 0, 0, 0.063, R + 0.18, R + 0.119, 0.122, 0.004)
      disc(r, brass, R + 0.145, 0, 0.119, 0.045, 0.024)
      const p = gear(carrier, d, 0, h, n, m, brass, { d: 0.204, detail: false, h: 0.075 })
      const lever = smallArm(carrier, d, h + (i ? -0.216 : 0.216), i ? orange : steel)
      pin(carrier, d, 0, h - (i ? 0.285 : 0.123), h + (i ? 0.123 : 0.285), 0.061, 0)
      gears.push({ s, r, p, z })
      arms.push(lever)
    }
    ring(carrier, brass, 0, 0, 0.585, 0.122, 0.075, 0.124, 0.004)
    const k = b / (2 * b + 2 * n),
      gain = k * (1 + a / (a + 2 * n))
    return measured(
      t => {
        carrier.rotation.z = k * t
        gears[0].s.rotation.z = t
        gears[1].r.rotation.z = gain * t
        for (const [i, { p, z }] of gears.entries()) p.rotation.z = PI / n - ((i ? -k : 1 - k) * t * z) / n
      },
      '前圈速比',
      () => gain,
      '',
      tag('共用行星架', arms[1], 0.75, 0, 0.082, -1),
      tag('前输出圈', gears[1].r, 0, 1.65, 0.116)
    )
  },
})
