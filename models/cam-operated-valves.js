import {
  PI,
  cos,
  max,
  xy,
  place,
  range,
  pick,
  model,
  group,
  bench,
  post,
  disc,
  rodY,
  tag,
  steel,
  brass,
  iron,
  orange,
  dark,
  bright,
} from '../lib/solid.js'
import { polar, cam, rockerAngle } from '../lib/cam.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [149, 150],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['配气与控流', '往复驱动'],
    scene: ['发动机', '汽车'],
    also: ['配气'],
  },
  title: '多片凸轮配气',
  type: '连续旋转 → 分时升降',
  desc: '同轴的几片凸轮各有不同的相位或升程。比较两根推杆交替升降和单杆选择不同凸轮的效果。',
  detail:
    '图 149 的两片凸轮错开工作。图 150 则沿轴向选用不同升程的凸轮，可以改变阀门的开度。摇臂的角度按凸轮轮廓和杠杆下表面相切的位置计算。',
  english: {
    title: 'Cam-operated valves',
    summary:
      'Cams on one shaft differ in phase or lift. Compare two alternating followers with one that switches between cams.',
    detail:
      'The two cams in Fig. 149 work out of phase. In Fig. 150 shifting along the shaft selects a different cam lift, changing the valve opening. The rocker angle comes from the point where the cam profile is tangent to the underside of the lever.',
    aliases: { 149: 'Phased double cam', 150: 'Variable lift valve cam' },
  },
  controls: [
    pick('配气方式', ['交替升降', '小升程', '中升程', '大升程']),
    range('相位差', 90, 252, 1, 180, '°'),
  ],
  presets: { 150: [2, 120] },
  aliases: { 149: '错相双凸轮', 150: '变升程配气凸轮' },
  build(g, [mode, phase]) {
    const x = -1.017,
      y = -0.396,
      h = -2.032,
      D = 3.119,
      U = 0.882,
      L = 4.233
    bench(g, h, 6.572, 5.337)
    post(g, x, y, h, -1.991, 1.812)
    post(g, x + D, y + U, h, -2.076, 1.869)
    const cams = Array.from({ length: mode ? 3 : 2 }, (_, i) => {
      const z = mode ? (i + 1 - mode) * 0.753 : i * 1.638 - 0.819,
        v = mode ? 0.317 * (i + 1) : 0.843
      const pts = polar(a => 0.503 + v * max(0, cos(a)) ** 3)
      const disk = cam(g, x, y, z, pts, i ? steel : orange, 0.34)
      if (mode && i !== mode - 1) return { disk }
      const rocker = group(g, x + D, y + U, z)
      const lever = connecting(rocker, iron, L, 0, 0.165)
      lever.rotation.z = PI
      const link = group(g, 0, 0, z + 0.321)
      disc(link, brass, 0, 0, 0, 0.098, 0.148)
      rodY(link, bright, 0, 0.864, 0, 0.077, 1.621)
      rodY(link, dark, 0, 1.69, 0, 0.163, 0.08)
      disc(rocker, bright, -1.091, 0, 0.131, 0.084, 0.224)
      return { disk, lever, pts, link, rocker }
    })
    return {
      move(t) {
        cams.forEach(({ disk, pts, rocker, link }, i) => {
          const a = t + (i * phase * PI) / 180
          disk.rotation.z = a
          if (rocker) {
            const u = rockerAngle(pts, a, D, U, 0.165)
            rocker.rotation.z = u
            place(link, xy(x + D, y + U, -1.091, u))
          }
        })
      },
      labels: [
        tag('凸轮组', cams[0].disk, -0.334, 0, 0.197, -1),
        tag('阀杆', cams.find(c => c.link).link, 0, 1.22, 0.076),
      ],
    }
  },
})
