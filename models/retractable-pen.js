import {
  TAU,
  PI,
  cos,
  sin,
  mod,
  floor,
  smooth,
  phase,
  mix,
  group,
  bench,
  model,
  pick,
  range,
  coil,
  ring,
  sector,
  disc,
  turned,
  box,
  tag,
  steel,
  paint,
  teal,
  bright,
  orange,
  brass,
  dark,
  iron,
  round,
} from '../lib/solid.js'
import { sweep } from '../lib/helix.js'

// Local +Z runs from the button to the point. Two clicks make a full
// extend/retract cycle. A lug follows the high side of the sloping tooth.
const crest = -0.225
function stop(track, u, travel) {
  const bottom = -1.04 + (mod(track, 2) ? travel : 0)
  return mix(crest, bottom, Math.min(u / 0.78, 1))
}
export function clickPose(t, n, travel) {
  const k = floor(t / PI),
    u = mod(t, PI) / PI
  const ease = (a, b) => smooth(phase(u, a, b))
  const entry = 0.048
  const start = stop(k, 1, travel) + 0.03
  const next = entry + 0.76 * ease(0.54, 0.86)
  const z = mix(mix(start, crest + 0.037, ease(0.06, 0.36)), stop(k + 1, next, travel) + 0.03, ease(0.47, 0.54))
  const angle = ((k + 0.808 + (1 + entry - 0.808) * ease(0.36, 0.47) + (next - entry)) * TAU) / n
  return { z, angle }
}
export default model({
  refs: [],
  legacy: 15,
  modern: true,
  cat: '凸轮',
  facets: {
    motion: ['往复 → 步进', '触发 → 启停'],
    purpose: ['锁定与释放', '分度'],
    scene: ['日用器具'],
    also: ['间歇'],
  },
  title: '按动笔交替锁止',
  type: '两次按压 → 伸出与收回',
  desc: '每按一次，橙色转子就越过一格。松手后，弹簧把凸耳推回深浅交替的槽底，笔尖交替伸出和收回。',
  detail:
    '左端按钮先轴向推动转子，凸耳离开挡肩后再转过齿尖。弹簧回推时，斜面引导凸耳落到下一处止挡。深槽让笔芯退得更远，浅槽使笔尖保持伸出。为看清动作，这里剖开了笔杆，并按相位给定拨齿的预转量。',
  english: {
    title: 'Click pen latch',
    summary:
      'Each press indexes the orange rotor. A spring returns the lugs to alternating stops, extending or retracting the tip.',
    detail:
      'The button pushes the rotor clear of a shoulder. A small turn carries the lugs over the crest. Spring return then guides them down the next ramp. A deep stop retracts the refill and a shallow one holds it out. The barrel is cut away and the initial indexing twist is prescribed.',
    keywords: 'retractable pen|push push|ballpoint|index cam',
  },
  keywords: '圆珠笔 中性笔 按压笔 按动开关 笔芯 自锁 现代生活',
  angle: 161,
  controls: [pick('导槽总数', ['6 槽', '8 槽', '10 槽'], 1), range('深浅槽差', 0.39, 0.58, 0.01, 0.48)],
  build(root, [index, travel]) {
    const n = 6 + index * 2,
      pitch = TAU / n
    bench(root, -1.38, 7.8, 2.48)
    for (const x of [-2.05, 2.02]) {
      box(root, paint, x, -1.02, 0, 0.42, 0.72, 0.59)
      box(root, iron, x, -1.3, 0, 0.82, 0.16, 1.02)
    }
    const g = group(root)
    g.rotation.y = PI / 2
    // Open the front of the shell but leave a continuous back spine.
    sector(g, iron, 0, 0, -0.03, 0.803, 0.723, -1.22, 1.22, 4.37, 0.01)
    for (const x of [-2.055, 2.02]) {
      ring(g, dark, 0, 0, x, 0.82, 0.674, 0.32)
      ring(g, bright, 0, 0, x - 0.16, 0.833, 0.666, 0.047)
      ring(g, bright, 0, 0, x + 0.16, 0.833, 0.666, 0.047)
    }
    ring(g, iron, 0, 0, -2.05, 0.7, 0.372, 0.37)
    ring(g, steel, 0, 0, -1.66, 0.742, 0.403, 0.41)
    for (let i = 0; i < n; i++) {
      sweep(
        g,
        i % 2 ? steel : iron,
        f => {
          const a = (i + f) * pitch,
            end = stop(i, f, travel)
          return [
            [0.4, -1.46],
            [0.677, -1.46],
            [0.677, end],
            [0.4, end],
          ].map(([r, z]) => [r * cos(a), r * sin(a), z])
        },
        50
      )
    }
    const button = group(g)
    disc(button, steel, 0, 0, -1.181, 0.344, 2.346)
    disc(button, orange, 0, 0, -2.46, 0.48, 0.264)
    ring(button, paint, 0, 0, -2.394, 0.49, 0.45, 0.033, 0.006)
    disc(button, brass, 0, 0, -2.605, 0.37, 0.03)
    const rotor = group(g)
    disc(rotor, orange, 0, 0, 0.272, 0.366, 0.544)
    for (let i = 0; i < n; i += 2) {
      const a = i * pitch
      sector(rotor, orange, 0, 0, 0.169, 0.611, 0.35, a, a + 0.15 * pitch, 0.338, 0)
      sector(rotor, brass, 0, 0, 0.355, 0.601, 0.377, a, a + 0.15 * pitch, 0.035, 0.003)
    }
    disc(rotor, dark, 0, 0, 0.555, 0.345, 0.032)
    const refill = group(g)
    disc(refill, brass, 0, 0, 0.69, 0.344, 0.224)
    disc(refill, teal, 0, 0, 2.011, 0.117, 2.52)
    disc(refill, bright, 0, 0, 3.413, 0.112, 0.315)
    const tip = turned(
      refill,
      brass,
      0,
      0,
      0,
      [
        [3.56, 0.114],
        [3.655, 0.114],
        [3.824, 0.042],
        [3.829, 0.001],
      ],
      0
    )
    const spring = coil(g, steel, [0, 0, 0.4], [0, 0, 1.87], 0.259, 0.023, 9)
    ring(g, dark, 0, 0, 2.023, 0.702, 0.146, 0.311)
    turned(
      g,
      steel,
      0,
      0,
      0,
      [
        [2.17, 0.668],
        [2.273, 0.669],
        [2.87, 0.33],
        [3.09, 0.177],
      ],
      0.135
    )
    ring(g, paint, 0, 0, 2.228, 0.697, 0.655, 0.08)
    return {
      move(t) {
        const { z, angle } = clickPose(t, n, travel)
        button.position.z = refill.position.z = rotor.position.z = z
        rotor.rotation.z = angle
        spring.join([0, 0, z + 0.856], [0, 0, 1.813])
      },
      labels: [
        tag('按帽', button, -0.39, 0.24, -2.51, -1),
        tag('分度转子', rotor, -0.266, 0.226, 0.38, 1, -1),
        tag('笔尖', tip, 0, 0, 3.779, 1, 1),
      ],
      metric: '每次分度 ' + round(360 / n) + '°',
    }
  },
})
