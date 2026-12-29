import {
  cos,
  xy,
  place,
  round,
  model,
  range,
  group,
  arm,
  post,
  bench,
  box,
  ring,
  pin,
  bore,
  path,
  plate,
  hole,
  bolt,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
} from '../lib/solid.js'

export default model({
  refs: [424],
  cat: '活塞',
  facets: { motion: ['直线 → 旋转', '旋转 → 直线'], purpose: ['动力转换', '运动合成'], scene: ['发动机'] },
  title: '双向方活塞机构',
  type: '正交往复 → 圆周运动',
  desc: '外框只能左右走，内活塞只能在框里上下走。两个方向的位移合起来，刚好让销轴沿圆周运动。',
  detail:
    '从正面观察橙色活塞和银色框架。曲柄销沿横向的投影带着外框平移，沿纵向的投影决定内活塞在框内的位置。两个方向错开四分之一周期。',
  english: {
    title: 'Square piston engine',
    summary:
      'A frame slides sideways while a piston moves up and down inside it. Together they carry the pin around a circle.',
    detail:
      'From the front, watch the orange piston and silver frame. The crankpin’s horizontal position sets the frame’s travel. Its vertical position sets the piston’s height inside the frame. These motions differ by a quarter cycle.',
  },
  controls: [range('曲柄半径', 0.491, 1.067, 0.003, 0.908), range('活塞宽度', 1.039, 1.933, 0.003, 1.57)],

  build(g, [r, w]) {
    const H = r + 0.852,
      W = w / 2 + 0.286,
      x = W + r + 0.183,
      h = -H - 0.259
    bench(g, h, 2 * x + 1.027, 3.376)
    post(g, 0, 0, h, -1.177, -0.432)
    const crank = arm(g, brass, r, -0.568, 0.227)
    pin(crank, r, 0, 0.095, 1.117)
    for (const i of [-1, 1]) {
      box(g, dark, 0, i * (H + 0.136), 0, 2 * x + 0.334, 0.246, 0.894)
      box(g, iron, i * (x + 0.069), 0, 0, 0.178, 2 * H + 0.039, 0.876)
      for (const j of [-1, 1]) bolt(g, j * x, i * (H + 0.136), 0.451, 0.085)
    }
    const out = group(g)
    for (const i of [-1, 1]) {
      box(out, steel, 0, i * (H - 0.129), 0, 2 * W, 0.221, 0.62)
      box(out, iron, i * (w / 2 + 0.148), 0, 0, 0.25, 2 * H - 0.445, 0.624)
    }
    const inside = group(g)
    const s = path([
      [-w / 2, -0.479],
      [w / 2, -0.479],
      [w / 2, 0.479],
      [-w / 2, 0.479],
    ])
    hole(s, 0, 0, 0.135)
    plate(inside, orange, s, 0, 0, 0, 0.54, 0.012)
    ring(inside, dark, 0, 0, 0.337, 0.271, bore, 0.159)
    return {
      move(t) {
        crank.rotation.z = t
        out.position.x = r * cos(t)
        place(inside, xy(0, 0, r, t))
      },
      labels: [tag('外框', out, -W + 0.159, 0, 0.309, -1), tag('内活塞', inside, 0.329, 0, 0.28)],
      metric: '横向和纵向行程均为 ' + round(2 * r),
    }
  },
})
