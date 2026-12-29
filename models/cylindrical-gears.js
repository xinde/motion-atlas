import { TAU, max, model, pick, range, round, bench, post, group, tag, orange, iron } from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'

const teeth = [range('主动轮齿数', 14, 28, 1, 16, ' 齿'), range('从动轮齿数', 16, 36, 1, 24, ' 齿')]

export default model({
  refs: [24, 40, 41, 44],
  cat: '齿轮',
  facets: {
    motion: ['旋转 → 旋转'],
    purpose: ['动力传递', '换向', '减速', '增速'],
    scene: ['工业传动', '机床', '汽车', '钟表'],
  },
  title: '圆柱齿轮传动',
  type: '旋转运动 → 反向旋转',
  desc: '橙色齿轮带动第二只齿轮反转。试着改变齿数，观察定位点多久转回原处。',
  detail:
    '两个外齿轮啮合时，转速与各自齿数成反比。切到俯视图，比较平行的直齿、单向倾斜的斜齿、两侧旋向相反的人字齿和四片错开的叠齿。改变齿形会改变接触顺序，传动比仍由齿数决定。',
  english: {
    title: 'Cylindrical gears',
    summary:
      'The orange gear drives its neighbor in reverse. Change the tooth counts and watch the marks come back around.',
    detail:
      'External gears turn at speeds inversely proportional to their tooth counts. From above, compare spur teeth, helical teeth, opposing helices on a herringbone gear and four staggered gear discs. Their profiles change the order of contact while the tooth counts set the ratio.',
    aliases: { 24: 'Spur gears', 40: 'Herringbone gears', 41: 'Helical gears', 44: 'Staggered gear discs' },
    keywords: 'spur gear|helical gear|herringbone|gearbox|parallel shafts',
  },
  controls: [...teeth, pick('齿形', ['直齿', '斜齿', '人字齿', '错齿'])],
  legacy: 2,
  angle: 25,
  aliases: { 24: '直齿轮传动', 40: '人字齿轮', 41: '斜齿轮', 44: '多片错齿齿轮' },
  presets: { 40: [18, 24, 2], 41: [18, 24, 1], 44: [18, 24, 3] },
  keywords: '直齿轮 斜齿 人字 圆柱齿轮 变速箱',
  build(g, [n, N, mode]) {
    const m = 6.24 / (n + N),
      r = (n * m) / 2,
      R = (N * m) / 2,
      h = -max(r, R) - 0.349
    const depth = mode ? 1.1 : 0.471
    bench(g, h, 7.166, 3.4)
    const wheels = [-R, r].map((x, k) => {
      post(g, x, 0, h, -1.047, depth / 2 + 0.084)
      const wheel = group(g, x, 0, 0),
        z = k ? N : n,
        sign = k ? -1 : 1
      const c = mode === 3 ? 4 : 1
      for (let i = 0; i < c; i++) {
        const a = gear(wheel, 0, 0, depth * ((i + 0.5) / c - 0.5), z, m, k ? iron : orange, {
          d: depth / c - 0.008,
          detail: i === c - 1,
          helix: c === 1 && mode ? (sign * 6.93) / z : 0,
          chevron: mode === 2,
        })
        a.rotation.z = (((sign * TAU) / z) * i) / c
      }
      return wheel
    })
    return {
      move(t) {
        wheels[0].rotation.z = t
        wheels[1].rotation.z = meshAngle(t, n, N)
      },
      labels: [
        tag('主动轮', wheels[0], 0, 0, depth / 2 + 0.15, -1),
        tag('从动轮', wheels[1], 0, 0, depth / 2 + 0.15),
      ],
      metric: '输出转速为输入的 ' + round(n / N, 3) + ' 倍',
    }
  },
})
