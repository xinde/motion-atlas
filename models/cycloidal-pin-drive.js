import {
  T,
  TAU,
  PI,
  sin,
  cos,
  hypot,
  arm,
  ring,
  box,
  disc,
  plate,
  hole,
  bolt,
  group,
  tag,
  model,
  range,
  pick,
  bench,
  steel,
  bright,
  paint,
  black,
  brass,
  dark,
  orange,
  iron,
} from '../lib/solid.js'

const pitch = 2.56,
  roller = 0.159,
  output = 1.369,
  pin = 0.123
// In the disc frame a fixed pin center follows C(a) = R exp(ia) - e exp(iNa).
// Its inward normal offset gives the working flank, including the roller radius.
export function flank(a, n, e) {
  const x = pitch * cos(a),
    y = pitch * sin(a)
  const u = e * cos(n * a),
    v = e * sin(n * a)
  const nx = x - n * u,
    ny = y - n * v
  const scale = (roller + 0.013) / hypot(nx, ny)
  return [x - u - nx * scale, y - v - ny * scale]
}
export default model({
  refs: [],
  legacy: 19,
  modern: true,
  cat: '轮系',
  facets: { motion: ['旋转 → 旋转'], purpose: ['减速', '换向'], scene: ['机器人', '工业传动'], also: ['齿轮'] },
  title: '摆线针轮减速器',
  type: '偏心回转 → 反向减速',
  desc: '中央偏心轴快速转动，橙色摆线盘沿固定针齿滚动。盯住盘上的白点，看它缓慢地向反方向移动。',
  detail:
    '外圈针齿比摆线盘的齿瓣多一个。输入轴每转一圈，摆线盘反向转过一个齿瓣的角度。输出销在放大的圆孔内相对移动，把偏心运动留在孔内，只把慢速旋转传给前面的输出架。模型展示单盘一级传动。',
  english: {
    title: 'Cycloidal reducer',
    summary: 'Follow the white mark on the orange disc. It turns slowly backward as the eccentric shaft spins.',
    detail:
      'The ring has one more pin than the disc has lobes. Each input turn rotates the disc backward by one lobe pitch. Output pins move within oversized holes to accommodate the orbit, so the front carrier turns about a fixed axis. This is a single-disc stage.',
    keywords: 'cycloidal drive|pinwheel|robot joint|speed reducer',
  },
  keywords: '摆线齿轮 机器人关节 少齿差 减速机 针齿 RV 现代生活',
  angle: 55,
  controls: [
    pick('针齿数量', ['9 针', '11 针', '13 针', '15 针'], 1),
    range('偏心量', 0.085, 0.125, 0.005, 0.12),
  ],
  build(g, [mode, e]) {
    const n = 9 + mode * 2
    bench(g, -3.31, 6.98, 3.164)
    for (const s of [-1, 1]) {
      box(g, paint, s * 1.03, -2.97, -0.584, 0.637, 0.682, 1.204)
      box(g, iron, s * 1.03, -3.242, -0.41, 1.476, 0.135, 1.847)
      bolt(g, s * 1.378, -3.174, 0.171, 0.109, true)
    }
    ring(g, dark, 0, 0, -0.62, 2.998, 0.291, 0.355)
    ring(g, iron, 0, 0, -0.05, 3.028, 2.804, 0.803)
    ring(g, bright, 0, 0, 0.362, 3.026, 2.942, 0.039, 0.006)
    for (let i = 0; i < n; i++) {
      const a = (TAU * i) / n,
        x = pitch * cos(a),
        y = pitch * sin(a)
      disc(g, bright, x, y, -0.03, 0.082, 0.939, 28)
      const sleeve = ring(g, steel, x, y, -0.039, roller, 0.089, 0.77, 0.007)
      // The visible steel sleeves are shown fixed on their axes.
      disc(sleeve, black, 0, 0, 0.402, 0.131, 0.038, 24)
      disc(sleeve, brass, 0, 0, 0.428, 0.069, 0.023, 20)
      bolt(g, 2.879 * cos(a + PI / n), 2.879 * sin(a + PI / n), 0.354, 0.069)
    }
    const shaft = group(g)
    disc(shaft, bright, 0, 0, -0.152, 0.277, 1.478)
    ring(shaft, paint, 0, 0, 0.591, 0.265, 0.082, 0.042, 0.007)
    disc(shaft, orange, 0.185, 0, 0.621, 0.047, 0.023)
    const eccentric = new T.Shape()
    eccentric.absarc(e, 0, 0.564, 0, TAU)
    hole(eccentric, 0, 0, 0.268)
    plate(shaft, brass, eccentric, 0, 0, 0.006, 0.724, 0.008)
    const blank = new T.Shape()
    for (let i = 0; i < 96 * n; i++) {
      const p = flank((TAU * i) / (96 * n), n, e)
      if (i) blank.lineTo(...p)
      else blank.moveTo(...p)
    }
    blank.closePath()
    hole(blank, 0, 0, 0.692)
    for (let i = 0; i < 6; i++)
      hole(blank, output * cos((i * PI) / 3), output * sin((i * PI) / 3), pin + e + 0.024)
    const wheel = group(g)
    plate(wheel, orange, blank, 0, 0, 0, 0.584, 0.008)
    ring(wheel, black, 0, 0, 0.018, 0.691, 0.582, 0.644, 0.008)
    ring(wheel, bright, 0, 0, 0.308, 0.687, 0.585, 0.069, 0.006)
    disc(wheel, bright, 0.947, 0, 0.302, 0.092, 0.024, 28)
    const cage = group(g)
    ring(cage, steel, 0, 0, 0.601, 1.998, 1.809, 0.165)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      const armature = group(cage)
      armature.rotation.z = a
      arm(armature, steel, 0.53, 0.601, 0.164, 0.165, {
        flat: true,
        bush: false,
        holes: [[0, 0, pin + 0.005]],
      }).position.x = output
      disc(armature, bright, output, 0, 0.146, pin, 1.149, 36)
      disc(armature, dark, output, 0, 0.74, 0.133, 0.046, 32)
      disc(armature, i ? brass : orange, output, 0, 0.773, 0.086, 0.027, 28)
    }
    return {
      move(t) {
        shaft.rotation.z = t
        wheel.position.set(e * cos(t), e * sin(t), 0)
        wheel.rotation.z = cage.rotation.z = -t / (n - 1)
      },
      labels: [
        tag('摆线盘', wheel, 0.668, 1.067, 0.301, -1),
        tag('偏心轴', shaft, 0.099, 0, 0.605, 1, 1),
        tag('输出架', cage, 1.612, 1.022, 0.675),
      ],
      metric: '减速比 ' + (n - 1) + ' ∶ 1',
    }
  },
})
