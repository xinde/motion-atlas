import {
  model,
  range,
  group,
  pin,
  box,
  teal,
  steel,
  orange,
  sin,
  sqrt,
  place,
  face,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { feedSpindle, trunnion } from '../lib/assemblies/thread-drive.js'
import { smallArm } from '../lib/assemblies/gear-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 91,
  classicTopic: 10,
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['增力'], scene: ['教学演示', '金属加工'], also: ['连杆'] },
  title: '浮轴菱形螺旋压力机',
  type: '旋转 → 直线',
  desc: '菱形上顶点固定，横向丝杠本身也随螺母一起升降。',
  detail: '左右螺母是两个侧顶点，下顶点的竖直行程是丝杠轴心行程的两倍。',
  tryIt: ['对照轴端座与下压头的位移。', 'Compare the vertical shifts of shaft and ram.'],
  reading: [
    {
      label: 'Artobolevsky № 2243 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25366023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Floating-spindle press',
    summary: 'An opposed spindle floats vertically with the side corners of a rhombus.',
    detail: 'With the top corner fixed, the bottom ram travels twice as far as the spindle center.',
    keywords: '',
  },
  keywords: 'A2243 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('导程', 0.32, 0.51, 0.01, 0.4), range('菱形边长', 2.11, 2.32, 0.01, 2.21)],
  build(g, [a, b]) {
    panel(g, 7.71, 5.68, 3.09)
    const spindle = feedSpindle(g, a),
      H = [0, 2.2],
      slide = group(g)
    pin(g, ...H, 0, 1.418, 0.061)
    pin(slide, 0, 0, 0.829, 1.42, 0.061)
    box(slide, teal, 0, -0.128, 0.757, 0.74, 0.29, 0.139)
    const links = [-1, 1].map((s, i) => {
      box(g, steel, 2.749 * s, 0.41, 0.111, 0.074, 2.38, 0.212)
      return [trunnion(g, 1.42), smallArm(g, b, 1 + i * 0.17, orange), smallArm(g, b, 1.17 + i * 0.17, steel)]
    })
    return measured(
      t => {
        const xs = spindle.move(sin(t)),
          h = sqrt(b * b - xs[0] ** 2),
          U = [0, H[1] - 2 * h]
        spindle.frame.position.y = H[1] - h
        place(slide, U)
        links.forEach(([s, u, v], i) => {
          const P = [xs[i], H[1] - h]
          place(s, P)
          face(u, P, H)
          face(v, P, U)
        })
      },
      '压头高度',
      () => slide.position.y,
      '',
      tag('浮动轴承座', spindle.frame, -2.97, 0, 0.7, -1),
      tag('压头', slide, 0, 0, 1.5)
    )
  },
})
