import {
  model,
  range,
  bench,
  hypot,
  group,
  turned,
  orange,
  teal,
  disc,
  steel,
  brass,
  ring,
  iron,
  box,
  mesh,
  T,
  tag,
} from '../lib/solid.js'
import { screwAxis } from '../lib/assemblies/thread-drive.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 103,
  classicTopic: 11,
  cat: '摩擦',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['教学演示', '工业传动'] },
  title: '双锥移环无级传动',
  type: '旋转 → 旋转',
  desc: '在两只相反锥度的滚筒间移动中间环，交换大小接触半径。',
  detail: '用窄圆冠环近似锥环，按两处纯滚动关系计算速比。调节时忽略滑移。',
  tryIt: [
    '把环从左端移到右端，观察输出标记由慢变快。',
    'Shift the ring between the ends to compare output speeds.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 3472 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25877023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Double-cone ring variator',
    summary: 'A shiftable ring exchanges the working radii on opposing cones.',
    detail:
      'A narrow crowned ring approximates the tapered band. Speed follows ideal rolling at both contacts.',
    keywords: '',
  },
  keywords: 'A3472 阿尔托博列夫斯基 Artobolevsky',
  angle: 64,
  controls: [range('传动环位置', -1.22, 1.22, 0.01, 0.48), range('锥面斜率', 0.12, 0.26, 0.01, 0.21)],
  build(g, [a, b]) {
    bench(g, -2.43, 6.24, 3.37)
    const mid = 0.665,
      R = 0.414,
      d = 0.089,
      h = mid + R + d * hypot(1, b) + 0.006
    const wheels = [-1, 1].map(s => {
      const axis = screwAxis(g, 0, h * s, 0)
      const rotor = group(axis)
      turned(
        rotor,
        s < 0 ? orange : teal,
        0,
        0,
        0,
        [
          [-1.78, mid + s * b * 1.78],
          [1.78, mid - s * b * 1.78],
        ],
        0.128,
        78
      )
      disc(rotor, steel, 0, 0, 0, 0.117, 5.48)
      disc(rotor, brass, 0.16, 0, -s * 1.794, 0.028, 0.022)
      for (const j of [-1, 1]) {
        ring(axis, iron, 0, 0, j * 2.33, 0.223, 0.129, 0.339, 0.005)
        const H = s < 0 ? 2.43 - h - 0.216 : 2 * h - 0.432
        box(axis, iron, 0, -H / 2 - 0.216, j * 2.33, 0.193, H, 0.25)
      }
      return rotor
    })
    const center = screwAxis(g, a, b * a, 0)
    mesh(center, new T.TorusGeometry(R, d, 24, 80), brass)
    disc(center, iron, R, 0, 0.108, 0.052, 0.052)
    const contact = a + (b * d) / hypot(1, b),
      ratio = (mid + b * contact) / (mid - b * (a - (b * d) / hypot(1, b)))
    return measured(
      t => {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = ratio * t
        center.rotation.z = (-t * (mid + b * contact)) / (R + d / hypot(1, b))
      },
      '输出速比',
      () => ratio,
      '',
      tag('输入锥', wheels[0], 0, 0, -1.66, -1),
      tag('中间传动环', center, 0, R, 0.11)
    )
  },
})
