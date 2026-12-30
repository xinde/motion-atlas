import {
  model,
  range,
  bench,
  group,
  PI,
  steel,
  orange,
  disc,
  iron,
  ring,
  teal,
  brass,
  box,
  dark,
  smooth,
  phase,
  TAU,
  tag,
} from '../lib/solid.js'
import { gear, meshAngle } from '../lib/gears.js'
import { pillar, copper, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 80,
  modern: true,
  cat: '齿轮',
  facets: {
    motion: ['直线 → 直线', '旋转 → 旋转'],
    purpose: ['离合', '切换与联锁'],
    scene: ['发动机', '汽车'],
    also: ['离合'],
  },
  title: '启动机预啮合机构',
  type: '直线 → 直线',
  desc: '拨叉先把小齿轮送入齿圈，再闭合主触点，超越离合允许脱开。',
  detail:
    '预啮合阶段拨叉沿轴线推动小齿轮，齿面到位后主触点再闭合。发动机升速时齿圈反拖小齿轮，单向离合允许它超过启动轴转速。随后退齿复位。',
  english: {
    title: 'Starter pinion engagement',
    summary: 'A fork pushes a starter pinion into mesh before the contacts close.',
    detail:
      'After engagement the ring gear speeds up. The pinion can then overrun the starter shaft through a one-way clutch. Reversing the fork withdraws the pinion.',
  },
  keywords: '轴向行程 齿圈转速',
  angle: 98,
  controls: [range('轴向行程', 0.85, 1.54, 0.03, 1.27), range('齿圈相对转速', 0.65, 2.15, 0.05, 1.45)],
  build(g, [stroke, rpm]) {
    bench(g, -2.466, 7.214, 4.531)
    const frame = group(g)
    frame.rotation.y = PI / 2
    const big = gear(frame, -0.775, 0, 1.599, 32, 0.103, steel, { d: 0.312, h: 0.186, detail: false })
    const x = 1.491
    const small = gear(frame, x, 0, 0, 12, 0.103, orange, { d: 0.341, h: 0.149, detail: false })
    for (const s of [-1, 1]) {
      pillar(g, s * 2.867, -2.466, -0.183, 0.775, 0.445, 0.494)
      pillar(g, s * 2.867, -2.466, -0.173, -x, 0.445, 0.492)
    }
    disc(frame, iron, -0.775, 0, 0, 0.164, 6.142)
    disc(frame, steel, x, 0, 0, 0.128, 6.114)
    const drive = group(frame, x, 0, -1.878)
    ring(drive, teal, 0, 0, 0, 0.811, 0.169, 1.198)
    disc(drive, orange, 0.634, 0, 0.617, 0.113, 0.079)
    const fork = group(frame, x, 0, 0)
    ring(fork, brass, 0, 0, 0, 0.395, 0.174, 0.193)
    box(fork, iron, 0, 0.766, 0, 0.192, 0.923, 0.174)
    box(fork, copper, 0, 1.214, 0, 0.36, 0.202, 0.289)
    box(frame, brass, x, 1.214, 1.587, 0.382, 0.228, 0.435)
    ring(frame, dark, x, 0, 1.947, 0.211, 0.157, 0.294)
    box(frame, dark, x, 0.737, 1.947, 0.218, 1.108, 0.28)
    return rig(
      (t, u) => {
        const engagement = smooth(phase(u, 0, 0.393))
        const start = smooth(phase(u, 0.419, 0.873))
        const free = smooth(phase(u, 0.751, 0.938))
        small.position.z = 1.599 - (1 - engagement) * stroke
        fork.position.z = small.position.z - 0.389
        drive.rotation.z = TAU * start
        small.rotation.z = drive.rotation.z + rpm * free * 3.58
        big.rotation.z = meshAngle(small.rotation.z, 12, 32, PI)
      },
      tag('小齿轮', small, 0, 0.469, 0.169),
      tag('预啮合拨叉', fork, 0, 1.074, 0.095),
      tag('飞轮齿圈', big, -1.192, 0.509, 0.163, -1)
    )
  },
})
