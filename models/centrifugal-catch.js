import {
  PI,
  TAU,
  cos,
  acos,
  min,
  clamp,
  smooth,
  model,
  pick,
  range,
  group,
  bench,
  post,
  pin,
  pulley,
  ring,
  disc,
  box,
  place,
  tag,
  iron,
  dark,
  orange,
  brass,
} from '../lib/solid.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [253],
  cat: '离合',
  facets: {
    motion: ['状态变化 → 位移', '触发 → 启停'],
    purpose: ['制动与止逆', '锁定与释放'],
    scene: ['起重搬运', '工业传动'],
  },
  title: '离心止动钩',
  type: '转速升高 → 外伸制停',
  desc: '轮鼓正常转动时，挂钩收在里面。选择超速工况，挂钩向外伸出，遇到机架上的销后停下。',
  detail:
    '把驱动相位停在接近固定销的位置，比较两种工况。演示以预设的伸出角和停转相位说明几何锁止，未模拟冲击、弹簧缓冲和实际载荷。',
  english: {
    title: 'Centrifugal catch',
    summary:
      'The hook stays inside the drum at normal speed. At overspeed it swings out to catch a fixed pin and stop the drum.',
    detail:
      'Pause just before the hook reaches the pin and compare the two speed settings. The model uses a preset hook angle and stopping phase to illustrate the lock. It omits impact, spring cushioning and actual loads.',
  },
  controls: [pick('工况', ['正常', '超速触发'], 1), range('止动钩数', 2, 5, 1, 3, ' 个')],

  build(g, [mode, n]) {
    const h = -2.467,
      R = 1.218
    bench(g, h, 5.429, 3.184)
    post(g, 0, 0, h, -1.061, 0.478)
    const drum = pulley(g, 0, 0, -0.409, 1.708, iron, 0.369)
    ring(g, dark, 0, 0, -0.171, 2.32, 2.137, 0.412)
    box(g, dark, 0, -2.336, -0.175, 0.952, 0.267, 0.381)
    disc(g, brass, 1.988, 0, 0.292, 0.117, 0.544)
    box(g, iron, 2.168, 0, 0.23, 0.347, 0.236, 0.36)
    const arms = Array.from({ length: n }, (_, i) => {
      const p = group(drum)
      p.rotation.z = (TAU * i) / n
      const hook = connecting(p, orange, 0.816, 0.637, 0.182)
      pin(p, R, 0, 0.162, 0.774)
      disc(hook, brass, 0.816, 0, 0, 0.151, 0.262)
      return hook
    })
    return {
      move(t) {
        const u = acos(cos(t)) / PI
        drum.rotation.z = mode ? -(TAU / n) * 0.657 * (1 - min(1, u * 1.41)) - 0.151 : t
        const a = mode ? 1.582 * (1 - smooth(clamp((u - 0.32) * 3.183, 0, 1))) : 1.582
        arms.forEach(hook => place(hook, [R, 0], -a))
      },
      labels: [tag('止动钩', arms[0], 0.592, 0, 0.087, -1), tag('挡销', g, 1.997, 0, 0.578)],
      metric: mode ? '外伸锁止演示' : '挂钩收起',
    }
  },
})
