import {
  model,
  range,
  group,
  T,
  TAU,
  hole,
  plate,
  teal,
  pin,
  steel,
  disc,
  iron,
  place,
  arm,
  PI,
  sin,
  crossing,
  atan2,
  face,
  between,
  deg,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { feedSpindle } from '../lib/assemblies/thread-drive.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 90,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 摆动'], purpose: ['动力传递'], scene: ['教学演示', '工业传动'], also: ['连杆'] },
  title: '对旋丝杠摆盘',
  type: '旋转 → 摆动',
  desc: '两段反向螺纹把两只螺母同时拉向中间，等长杆推动转盘。',
  detail: '两螺母关于盘心对称，连接点位于同一直径两端。前桥支承轮轴，让丝杠穿过后方。',
  tryIt: ['转到侧面看丝杠和摆盘的高度差。', 'View the gap between spindle and disk from the side.'],
  reading: [
    {
      label: 'Artobolevsky № 2232 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25353023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Opposed-thread disk rocker',
    summary: 'Opposite threads bring two nuts together to rock a disk.',
    detail:
      'Equal links push diametrically opposite pins. A front bridge supports the axle clear of the screw.',
    keywords: '',
  },
  keywords: 'A2232 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.32, 0.51, 0.01, 0.4), range('轮上销距半径', 0.97, 1.19, 0.01, 1.1)],
  build(g, [a, b]) {
    panel(g, 7.4, 4.3, 3.13)
    const spindle = feedSpindle(g, a),
      rotor = group(g)
    const body = new T.Shape()
    body.absarc(0, 0, b + 0.159, 0, TAU)
    for (const x of [-b, 0, b]) hole(body, x, 0, 0.081)
    for (const y of [-1, 1]) hole(body, 0, y * 0.672, 0.223)
    plate(rotor, teal, body, 0, 0, 1.2, 0.171, 0)
    const links = [-1, 1].map(s => {
      pin(rotor, s * b, 0, 0.89, 1.31, 0.06)
      return [smallArm(g, 1.34, 0.983, steel), pin(g, 0, 0, 0.851, 1.061, 0.061, 0)]
    })
    pin(g, 0, 0, 1.072, 1.594, 0.069)
    disc(g, iron, 0, 1.83, 0.742, 0.11, 1.485)
    place(arm(g, iron, 1.83, 1.527, 0.148, 0.119, { flat: true, holes: [[0, 0, 0.08]] }), [0, 0], PI / 2)
    return measured(
      t => {
        const xs = spindle.move(sin(t)),
          P = crossing([0, 0], [xs[1], 0], b, 1.34)
        rotor.rotation.z = atan2(P[1], P[0])
        links.forEach(([link, stud], i) => {
          const Q = [xs[i], 0]
          place(stud, Q)
          face(link, Q, i ? P : between([0, 0], P, -1))
        })
      },
      '转盘摆角',
      () => rotor.rotation.z / deg,
      '°',
      tag('对旋丝杠', spindle.shaft, 0, 0, -2.59, -1),
      tag('摆动盘', rotor, b, 0, 1.27)
    )
  },
})
