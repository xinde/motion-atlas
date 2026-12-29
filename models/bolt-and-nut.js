import {
  PI,
  TAU,
  sin,
  model,
  pick,
  round,
  bench,
  disc,
  tag,
  orange,
  iron,
  bright,
  dark,
  steel,
  brass,
} from '../lib/solid.js'
import { screw, nut, pitch } from '../lib/helix.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [102],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['连接与紧固'], scene: ['手动工具', '建筑与家具'] },
  title: '螺栓与螺母',
  type: '旋转运动 → 轴向移动',
  desc: '握住螺栓转动螺母。每旋转一圈，螺母沿轴向移动一个螺距。',
  detail:
    '从斜上方看，内外螺纹的凸起和凹槽交错。调整螺距可以比较相同转数下的位移。为保证螺母始终留在螺栓上，每行程三圈，随后退回。',
  english: {
    title: 'Bolt and nut',
    summary:
      'Hold the bolt still and turn the nut. Each full revolution moves the nut one thread pitch along the shaft.',
    detail:
      'Look from an angle above the bolt to see how the thread crests fit the opposing grooves. Vary the pitch to compare travel over the same number of turns. Each stroke lasts three turns before reversing to keep the nut on the bolt.',
  },
  controls: [pitch, pick('旋向', ['右旋', '左旋'])],

  build(g, [p, left]) {
    const h = -2.633,
      q = left ? -1 : 1
    bench(g, h, 3.981, 3.458)
    const axis = gearbox(g)
    screw(axis, steel, 0, 0, 0, 0.416, 0.558, p, 4.432, { hand: q, root: iron })
    const hex = nut(axis, orange, 0, 0, 0, 0.416, 0.558, p, 0.747, { hand: q, outer: 1.005 })
    disc(axis, dark, 0, 0, -2.366, 0.893, 0.512, 6)
    disc(axis, bright, 0, 0, 2.215, 0.41, 0.082, 48)
    disc(hex, brass, 0.76, 0, 0.39, 0.061, 0.032)
    return {
      move(t) {
        hex.rotation.z = 3 * PI * sin(t)
        hex.position.z = (q * p * hex.rotation.z) / TAU
      },
      labels: [tag('螺母', hex, 0.758, 0, 0.428), tag('螺纹', axis, -0.49, 0, 1.551, -1)],
      metric: '三圈位移 ' + round(3 * p, 3),
    }
  },
})
