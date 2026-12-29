import {
  PI,
  teal,
  sin,
  cos,
  place,
  range,
  model,
  group,
  post,
  bench,
  slotted,
  pin,
  pulley,
  ring,
  box,
  polygon,
  tag,
  steel,
  dark,
  iron,
  orange,
  brass,
  paint,
} from '../lib/solid.js'

export default model({
  refs: [400],
  cat: '凸轮',
  facets: {
    motion: ['曲线轨迹', '旋转 → 直线'],
    purpose: ['进给', '运动合成'],
    scene: ['纺织与缝纫'],
    also: ['连杆'],
  },
  title: '缝纫机四动送料',
  type: '双偏心 → 封闭送料轨迹',
  desc: '齿条露出针板后向前送布，随后沉入针板，在下方返回。两个方向的运动有相位差。',
  detail:
    '原图用弹簧和凸轮控制上下、前后两部分。本例以同一根偏心销在两条正交槽中的投影展示两个分量，两者相位相差四分之一圈。青色水平杆代表针板工作面，送料齿从板中间的开口伸出。',
  english: {
    title: 'Four-motion feed',
    summary:
      'The feed dog rises through the needle plate, carries the cloth forward, then drops below the plate to return.',
    detail:
      'The original uses springs and cams to control lift and feed. Here a single eccentric pin runs in two perpendicular slots to produce motions a quarter turn apart. The teal bar marks the needle plate surface. The teeth rise through its central opening.',
    keywords: 'feed dog|sewing machine',
  },
  controls: [range('偏心半径', 0.27, 0.533, 0.001, 0.39), range('送料齿数', 4, 10, 1, 8, ' 齿')],
  keywords: '四运动 送布牙',
  build(g, [s, n]) {
    const y = -0.393,
      floor = -2.318
    bench(g, floor, 6.914, 3.884)
    post(g, 0, y, floor, -1.481, -0.626)
    const drive = pulley(g, 0, y, -0.89, 1.006, iron, 0.342, 5)
    const vertical = group(g),
      bar = group(g)
    const a = slotted(vertical, iron, 2.989, -0.296, 0.228, 0.145, 0.196, 2.79, 0.126, [])
    place(a, [-1.494, 0])
    const b = slotted(bar, steel, 1.591, 0.482, 0.189, 0.165, 0.132, 1.46, 0.098, [])
    place(b, [0, -0.796], PI / 2)
    pin(drive, s, 0, 0.169, 1.718, 0.081, 0)
    for (const i of [-1, 1]) {
      box(g, paint, i * 1.926, -0.604, -0.291, 0.259, 3.441, 0.336)
      box(g, steel, i * 1.834, -0.419, -0.291, 0.197, 2.236, 0.351)
    }
    const teeth = group(g)
    for (let j = 0; j < n; j++) {
      const X = (j - (n - 1) / 2) * 0.185
      polygon(
        teeth,
        orange,
        [
          [X - 0.083, 1.342],
          [X + 0.073, 1.342],
          [X + 0.082, 1.578],
        ],
        0.972,
        0.198,
        [],
        0.005
      )
    }
    box(teeth, iron, 0, 1.244, 0.972, 1.957, 0.247, 0.262)
    box(teeth, dark, 0, 0.653, 0.971, 0.242, 1.033, 0.246)
    ring(teeth, brass, 0, 0, 0.926, 0.174, 0.09, 0.181, 0.011)
    box(teeth, iron, 0, 0.247, 0.964, 0.226, 0.205, 0.153)
    for (const i of [-1, 1]) {
      box(g, teal, i * 2.324, 1.021, 0.971, 1.516, 0.118, 0.972)
      box(g, dark, i * 2.664, -0.634, 0.935, 0.248, 3.331, 0.476)
    }
    return {
      move(t) {
        drive.rotation.z = t
        const X = s * cos(t),
          Y = y + s * sin(t)
        place(teeth, [X, Y])
        place(vertical, [0, Y])
        place(bar, [X, y])
      },
      labels: [tag('送料齿', teeth, 0.529, 1.412, 1.057), tag('偏心轮', drive, -0.671, -0.332, 0.244, -1)],
    }
  },
})
