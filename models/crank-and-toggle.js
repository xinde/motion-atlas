import {
  PI,
  xy,
  dist,
  crossing,
  place,
  face,
  angle,
  group,
  arm,
  slotted,
  pin,
  bench,
  post,
  ring,
  orange,
  iron,
  brass,
  steel,
  bore,
  model,
  range,
  pick,
  round,
  tag,
} from '../lib/solid.js'
import { crankDisk, connecting } from '../lib/linkage.js'

export default model({
  refs: [156, 157, 137],
  cat: '连杆',
  facets: { motion: ['旋转 → 摆动'], purpose: ['换向', '往复驱动'], scene: ['机床', '发动机'] },
  title: '曲柄肘杆传动',
  type: '旋转运动 → 转向往复',
  desc: '摆动的肘杆将曲柄运动转向。切换长槽、定长连杆和偏心叉，观察摆幅与速度的变化。',
  detail:
    '长槽允许销沿杆滑动，连杆则用固定的两轴间距约束角度。图 137 的偏心轮位于叉内，演示用加大的偏心滚子表示叉口接触。末端输出杆随关节轻微摆动。',
  english: {
    title: 'Crank and toggle',
    summary:
      'A bell crank redirects motion. Try a slot, a fixed-length link and an eccentric fork to compare swing and speed.',
    detail:
      'The slot lets the pin slide along the lever. The link fixes the distance between two pivots. Fig. 137 places an eccentric inside a fork, shown here with an enlarged eccentric roller to highlight contact. The output rod swings slightly with the joint.',
    aliases: { 137: 'Eccentric valve fork', 156: 'Slotted toggle', 157: 'Linked toggle' },
  },
  controls: [
    range('偏置半径', 0.391, 0.763, 0.001, 0.597),
    pick('输入连接', ['长槽', '连杆', '偏心叉']),
    range('输出臂长', 1.09, 1.88, 0.01, 1.43),
  ],
  presets: { 157: [0.597, 1, 1.43], 137: [0.459, 2, 1.3] },
  aliases: { 156: '槽式肘杆', 157: '连杆式肘杆', 137: '偏心叉配气杆' },
  build(g, [r, k, b]) {
    const h = -2.932,
      P = [0.082, -0.498],
      C = k === 1 ? [-2.176, 0.074] : [-1.362, 1.123]
    bench(g, h, 7.72, 3.296)
    const crank = crankDisk(g, C, r, h, -0.315, 0.921, k === 2 ? r + 0.59 : r + 0.261)
    post(g, ...P, h, -0.898, 0.824)
    const lever = group(g, ...P, 0),
      D = dist(C, P)
    let head, rod
    if (k === 1) {
      head = connecting(lever, iron, 1.562, 0.209)
      pin(head, 1.562, 0, -0.103, 0.431)
      rod = connecting(g, steel, 2.41, 0.526)
    } else {
      const s = k === 2 ? 0.324 : 0.13
      head = slotted(lever, iron, D + r + 0.144, 0.28, s + 0.13, 0.215, D - r - 0.081, D + r + 0.08, s)
      if (k === 2) ring(crank, brass, r, 0, 0.596, 0.313, bore, 0.312)
    }
    const tail = arm(lever, orange, b, 0.052, 0.184, 0.127, { bush: false })
    tail.rotation.z = -PI / 2
    pin(tail, b, 0, -0.115, 1.013)
    const output = connecting(g, steel, 1.141, 0.921)
    return {
      move(t) {
        crank.rotation.z = t
        const q = xy(...C, r, t),
          point = k === 1 ? crossing(P, q, 1.562, 2.41, -1) : q
        if (rod) face(rod, q, point)
        const a = angle(P, point)
        lever.rotation.z = a
        place(output, xy(...P, b, a - PI / 2), -PI / 2)
      },
      labels: [tag('肘杆', tail, b * 0.74, 0, 0.079), tag('输入盘', crank, 0, 0, 0.096, -1)],
      metric: '输入偏置 ' + round(r, 3),
    }
  },
})
