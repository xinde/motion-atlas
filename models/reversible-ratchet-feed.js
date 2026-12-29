import {
  PI,
  TAU,
  deg,
  xy,
  round,
  model,
  pick,
  group,
  bench,
  post,
  place,
  arm,
  pin,
  pulley,
  tag,
  orange,
  iron,
  steel,
} from '../lib/solid.js'
import { ratchet } from '../lib/ratchet.js'
import { toothCount, driver, lift, ratchetStep } from '../lib/assemblies/pawl-drives.js'

export default model({
  refs: [121, 155, 415],
  cat: '棘轮',
  facets: {
    motion: ['往复 → 步进', '直线 → 旋转'],
    purpose: ['进给', '换向'],
    scene: ['机床', '自动化'],
    also: ['间歇'],
  },
  title: '可逆棘轮进给',
  type: '推杆往复 → 可逆步进',
  desc: '把棘爪换到另一边，进给轴便反向转动。可比较圆盘和弯臂两种驱动。',
  detail:
    '机床工作台的每次进给量由一次拨过的齿数决定。图 415 从两个相反方向的爪中选择一个接合，这里展开到外缘。切换方向时，示例同时镜像了爪和齿的配合面，展示双向棘爪对相反齿面的作用。',
  english: {
    title: 'Reversible ratchet feed',
    summary:
      'Move the pawl to the opposite side to reverse the feed shaft. Compare the disc and bent-arm drives.',
    detail:
      'The number of teeth advanced per stroke sets the machine table feed. Fig. 415 selects one of two opposing pawls, shown here at the rim. Reversing the drive mirrors the mating faces of both pawl and teeth to show how a reversible pawl engages the other flank.',
    aliases: { 121: 'Reversing disc feed', 155: 'Reversing toggle feed', 415: 'Selectable pawl feed' },
  },
  controls: [toothCount, pick('进给方向', ['逆时针', '顺时针']), pick('载体', ['摆盘', '肘杆', '双爪'])],
  aliases: { 121: '摆盘双向进给', 155: '肘杆双向进给', 415: '双爪选向进给' },
  presets: { 155: [14, 1, 1], 415: [18, 1, 2] },
  build(g, [n, rev, mode]) {
    const h = -2.41,
      R = 1.42,
      s = TAU / n
    bench(g, h, 6.039, 3.118)
    const p = group(g)
    if (rev) p.scale.x = -1
    post(p, 0, 0, h, -1.14, 1.075)
    const w = ratchet(p, 0, 0, 0, R, n, steel)
    const a = driver(p, w, Math.round(n / 4) * s, 0.429)
    const frame = group(p)
    const idle = mode === 2 ? driver(p, w, -Math.round(n / 4) * s, 0.543, steel) : null
    if (!mode) pulley(frame, 0, 0, -0.442, 1.875, iron, 0.199, 5)
    const bar = arm(frame, orange, 1.833, 0.681, 0.191, 0.133)
    bar.rotation.z = -s / 2
    pin(bar, 1.833, 0, mode ? -0.106 : -1.201, 0.413)
    const link = group(p)

    const handle = arm(link, steel, 1.491, 0.944, 0.158, 0.126, { bush: false })
    handle.rotation.z = PI / 2
    const connector = arm(p, steel, 0.983, 0.441, 0.159, 0.13, { bush: false })
    connector.rotation.z = PI / 2
    return {
      move(t) {
        const u = lift(t) * s,
          v = ratchetStep(t, s)
        frame.rotation.z = u
        w.rotation.z = v
        a.set(u, v)
        if (idle) {
          idle.p.set(u, v, 0.217)
          idle.bar.rotation.z = idle.p.rotation.z
        }
        place(link, xy(0, 0, 1.833, bar.rotation.z + u))
        connector.rotation.z = u + 0.773
      },
      labels: [tag('换向爪', a.p, R + 0.131, 0, 0.267, -1), tag('推杆', handle, 0.911, 0, 0.068)],
      metric: '单次进给 ' + round(s / deg) + '°',
    }
  },
})
