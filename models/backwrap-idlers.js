import { model, range, pin, pulley, abs, steel, orange, teal, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { band } from '../lib/bands.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 102,
  classicTopic: 11,
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['换向'], scene: ['教学演示', '工业传动'] },
  title: '背绕双导轮换向',
  type: '旋转 → 旋转',
  desc: '让皮带从背面绕过第二只大轮，得到无交叉的反向等速传动。',
  detail: '小导轮把回程带引到两侧，两只等径大轮接触皮带的不同面。',
  tryIt: ['沿皮带绕行一周，检查转向标记。', 'Follow the belt around and compare rotation marks.'],
  reading: [
    {
      label: 'Artobolevsky № 3503 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25912023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Back-wrap belt reverser',
    summary: 'The belt back drives the second large pulley in reverse without crossing.',
    detail: 'Small idlers route the return spans. The equal main wheels meet opposite belt faces.',
    keywords: '',
  },
  keywords: 'A3503 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('工作轮半径', 0.5, 0.77, 0.01, 0.65), range('导轮间距', 2.46, 3.14, 0.01, 2.84)],
  build(g, [a, b]) {
    panel(g, 6.94, 4.56)
    const spec = [
      [-2, 0, a],
      [2.47, -b / 2, 0.307],
      [1.06, 0, -a],
      [2.47, b / 2, 0.307],
    ]
    band(g, spec, 0.318, 0.203, 0.058)
    const rotors = spec.map(([x, y, r], i) => {
      pin(g, x, y, 0, 0.526, 0.071)
      return pulley(g, x, y, 0.318, abs(r), i % 2 ? steel : i === 0 ? orange : teal, 0.295, 6, 0.083, false)
    })
    return measured(
      t => {
        rotors.forEach((w, i) => (w.rotation.z = (t * a) / spec[i][2]))
      },
      '导轮速比',
      () => a / 0.307,
      '',
      tag('主动带轮', rotors[0], 0, 0, 0.213, -1),
      tag('反向带轮', rotors[2], 0, 0, 0.213)
    )
  },
})
