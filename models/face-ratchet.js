import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  max,
  group,
  model,
  pick,
  range,
  bench,
  tag,
  pin,
  arm,
  disc,
  rodY,
  pulley,
  brass,
  steel,
  iron,
  orange,
  paint,
  polygon,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'

export default model({
  refs: [83, 237],
  cat: '棘轮',
  facets: {
    motion: ['往复 → 步进', '摆动 → 旋转'],
    purpose: ['分度', '单向传动'],
    scene: ['机床', '自动化'],
    also: ['间歇'],
  },
  title: '端面棘齿传动',
  type: '往复摆动 → 端面分度',
  desc: '爪尖落在水平轮的上端面。工作行程推过一个齿，回程时沿着斜面爬回。',
  detail:
    '从侧面可以看到棘齿在端面上形成一圈斜坡。图 83 用两个反向棘齿弧交替驱动，图 237 只有一根摆臂。模型把每段齿弧的接触端简化为一个抬升爪。',
  english: {
    title: 'Face ratchet',
    summary:
      'A pawl bears on the top face of a horizontal wheel. It advances one tooth, then climbs the slope on return.',
    detail:
      'Look from the side to see the ring of ramps on the wheel face. In Fig. 83 two opposed arcs of ratchet teeth drive alternately. Fig. 237 uses one rocking arm. A lifting pawl represents the working end of each arc.',
    aliases: { 83: 'Twin arc face ratchet', 237: 'Single-arm face ratchet' },
  },
  controls: [range('端齿数', 12, 24, 2, 18, ' 齿'), pick('驱动', ['双爪', '单爪'])],
  aliases: { 83: '双齿弧端面棘轮', 237: '单摆臂端面棘轮' },
  presets: { 237: [16, 1] },
  build(g, [n, k]) {
    bench(g, -1.892, 5.714, 4.442)
    const root = gearbox(g),
      wheel = pulley(root, 0, 0, -0.398, 1.838, iron, 0.26, 6)
    const pitch = TAU / n
    for (let i = 0; i < n; i++) {
      const block = group(wheel)
      block.rotation.z = i * pitch
      block.position.set(1.591 * cos(i * pitch), 1.591 * sin(i * pitch), 0.127)
      const top = group(block)
      top.rotation.y = PI / 2
      const L = 2 * 1.37 * Math.tan(pitch / 2)
      polygon(
        top,
        steel,
        [
          [0, -L / 2],
          [-0.241, -L / 2],
          [-0.064, L / 2],
          [0, L / 2],
        ],
        0,
        0.429,
        [],
        0
      )
    }
    pin(root, 0, 0, -1.89, 1.163)
    rodY(g, paint, 0, -1.257, 0, 0.37, 1.22)
    const levers = Array.from({ length: 2 - k }, (_, i) => {
      const hand = arm(root, orange, 1.598, 0.652 + i * 0.286, 0.186, 0.155, { bush: false })
      const stick = disc(hand, brass, 1.598, 0, -0.356, 0.078, 0.699)
      return { hand, stick }
    })
    return {
      move(t) {
        const u = (1 - cos(t)) * 0.5,
          tot = (Math.floor(t / TAU) * (2 - k) + (mod(t) < PI ? u : k ? 1 : 2 - u)) * pitch
        wheel.rotation.z = tot
        levers.forEach(({ hand, stick }, i) => {
          const a = i ? PI - u * pitch : u * pitch
          hand.rotation.z = a
          const contact = mod(a - tot + pitch * 0.5, pitch) / pitch
          const z = 0.652 + i * 0.286,
            target = contact > 0.725 ? -0.008 : -0.008 - 0.128 * max(0, contact - 0.204)
          stick.position.z = (target - z) / 2
          stick.scale.z = (z - target) / 0.699
        })
      },
      labels: [tag('端齿', wheel, 1.562, 0, 0.285), tag('摆臂', levers[0].hand, 1.014, 0, 0.124, -1)],
      metric: '每周期前进 ' + (2 - k) + ' 齿',
    }
  },
})
