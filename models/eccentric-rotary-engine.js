import {
  T,
  PI,
  TAU,
  sin,
  cos,
  sqrt,
  round,
  model,
  range,
  group,
  post,
  bench,
  box,
  ring,
  sector,
  bore,
  disc,
  plate,
  hole,
  bolt,
  tag,
  brass,
  orange,
  dark,
  steel,
  iron,
  paint,
} from '../lib/solid.js'
import { apertures } from '../lib/assemblies/rotor-housing.js'

export default model({
  refs: [425],
  cat: '活塞',
  facets: { motion: ['流体 → 机械运动', '旋转 → 直线'], purpose: ['动力转换'], scene: ['发动机'] },
  title: '偏心圆盘转子机',
  type: '偏心旋转 → 腔体容积变化',
  desc: '偏心圆盘与缸壁的最近点绕轴移动。上方可升降的挡板把圆盘两边的空间隔成进气腔和排气腔。',
  detail:
    '挡板底端装有随动滚子。它的高度由滚子中心与圆盘中心的固定距离算出。偏心距越大，挡板越需要向上让位，其总行程为偏心距的两倍。',
  english: {
    title: 'Eccentric rotary engine',
    summary:
      'An eccentric disc sweeps past a sliding divider. The spaces on either side form the inlet and exhaust chambers.',
    detail:
      'A roller follows the disc at the bottom of the divider. The fixed distance between the disc and roller centers determines the divider height. Greater eccentricity makes the divider rise farther. Its total stroke is twice the offset.',
  },
  controls: [range('偏心距', 0.266, 0.564, 0.002, 0.466), range('滚子半径', 0.091, 0.196, 0.003, 0.136)],

  build(g, [e, r]) {
    const R = 1.85,
      h = -2.388,
      Ri = R - e - 0.017
    bench(g, h, 5.499, 3.11)
    post(g, 0, 0, h, -0.992, 0.514)
    ring(g, paint, 0, 0, -0.482, R + 0.171, bore, 0.113)
    sector(g, steel, 0, 0, 0, R + 0.151, R + 0.014, PI / 2 + 0.131, PI * 2.5 - 0.131, 0.814)
    for (const i of [-1, 1]) {
      box(g, dark, i * 0.274, 2.209, 0, 0.135, 0.725, 0.779)
      box(g, iron, i * 0.761, h + 0.316, 0, 0.468, 0.624, 0.598)
    }
    apertures(g, 0.503, 1.529)
    const rotor = group(g),
      s = new T.Shape()
    s.absarc(e, 0, Ri - 0.013, 0, TAU)
    hole(s, 0, 0, 0.132)
    plate(rotor, orange, s, 0, 0, 0, 0.714, 0.013)
    ring(rotor, dark, 0, 0, 0.387, 0.265, bore, 0.074)
    bolt(rotor, e + 0.178, 0, 0.397, 0.124)
    const valve = group(g)
    box(valve, iron, 0, 0.92 + r, 0, 0.291, 1.838, 0.668, 0.022)
    disc(valve, brass, 0, 0, 0, r, 0.646)
    disc(valve, dark, 0, 0, 0.346, r * 0.415, 0.068)
    box(valve, brass, 0, 1.83 + r, 0, 0.389, 0.116, 0.762)
    return {
      move(t) {
        rotor.rotation.z = t
        valve.position.y = e * sin(t) + sqrt((Ri + r + 0.008) ** 2 - (e * cos(t)) ** 2)
      },
      labels: [tag('偏心盘', rotor, e + 0.556, -0.391, 0.359, -1), tag('升降挡板', valve, 0, 0.338, 0.353)],
      metric: '挡板行程 ' + round(2 * e),
    }
  },
})
