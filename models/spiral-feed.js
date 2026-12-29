import {
  TAU,
  cos,
  group,
  ring,
  box,
  disc,
  bench,
  post,
  pin,
  bore,
  slotted,
  tag,
  model,
  range,
  pick,
  round,
  orange,
  steel,
  iron,
  dark,
  brass,
} from '../lib/solid.js'
import { scroll } from '../lib/helix.js'

export default model({
  refs: [94, 99],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['进给'], scene: ['机床'] },
  title: '平面螺旋进给',
  type: '螺旋导向 → 径向移动',
  desc: '拨销既要沿着螺旋槽走，又只能沿直槽移动。每转一圈，它都会前进一个螺距。',
  detail:
    '图 94 的径向槽用于设定曲柄的有效半径，图 99 用螺旋线推动钻床进给。这里用两条相邻的螺旋凸缘形成导槽。运动到行程末端时反转输入，沿原路返回。',
  english: {
    title: 'Spiral feed',
    summary:
      'A pin follows a spiral groove while a straight slot limits its direction. Each turn advances it one pitch.',
    detail:
      'The radial slot in Fig. 94 sets the effective crank radius. In Fig. 99 the spiral feeds a drill. Two adjacent spiral ribs form the guide groove here. The input reverses at the end of travel to bring the pin back along the same path.',
    aliases: { 94: 'Adjustable crank disc', 99: 'Spiral drill feed' },
  },
  controls: [range('工作圈数', 1, 4, 1, 2, ' 圈'), pick('径向导向', ['多槽盘', '单导杆'])],
  presets: { 99: [4, 1] },
  aliases: { 94: '可调曲柄盘', 99: '钻床螺旋导向' },
  build(g, [n, k]) {
    const h = -2.551,
      r = 0.399,
      R = 1.854,
      p = (R - r) / (n + 1.16)
    bench(g, h, 5.368, 3.26)
    post(g, 0, 0, h, -0.907, 0.938)
    const disk = group(g)
    ring(disk, orange, 0, 0, -0.257, R + 0.298, bore, 0.247)
    scroll(disk, brass, -0.15, r, r + p * (n + 1.047), p, 0.267, 0.034)
    const guide = group(g)
    const rails = k ? 1 : 6
    for (let i = 0; i < rails; i++) {
      const rail = slotted(guide, k ? steel : iron, 2.002, 0.365, 0.151, 0.181, 0.486, 1.903, 0.091, [
        [0, 0, bore],
      ])
      rail.rotation.z = (TAU * i) / rails
    }
    const peg = group(g)
    pin(peg, 0, 0, -0.093, 0.517, 0.077)
    ring(peg, steel, 0, 0, 0.025, p * 0.5 - 0.045, 0.081, 0.181, 0.005)
    if (k) box(peg, steel, 1.096, 0, 0.679, 2.358, 0.206, 0.149)
    if (k) disc(peg, dark, 0, 0, 0.59, 0.096, 0.191)
    return {
      move(t) {
        const f = (1 - cos(t)) * 0.5
        disk.rotation.z = -TAU * n * f
        peg.position.x = r + p * (n * f + 0.5)
      },
      labels: [tag('导槽', disk, -1.032, 0.391, 0.117, -1), tag('拨销', peg, 0, 0, 0.592)],
      metric: '每圈进给 ' + round(p, 3),
    }
  },
})
