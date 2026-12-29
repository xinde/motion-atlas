import {
  PI,
  sqrt,
  xy,
  face,
  place,
  group,
  model,
  pick,
  range,
  round,
  bench,
  pin,
  arm,
  box,
  rodX,
  tag,
  orange,
  steel,
  dark,
  iron,
  brass,
} from '../lib/solid.js'
import { crankDisk, connecting, Xguide } from '../lib/linkage.js'

export default model({
  refs: [179, 186, 187, 188, 189],
  cat: '配气',
  facets: {
    motion: ['旋转 → 直线', '触发 → 启停'],
    purpose: ['配气与控流', '离合', '锁定与释放'],
    scene: ['发动机'],
    also: ['凸轮'],
  },
  title: '偏心杆脱扣机构',
  type: '偏心轮回转 → 阀杆离合',
  desc: '带槽的偏心杆放下后，短槽带动阀销往复。提起挂钩，销离开槽口，阀杆停下。',
  detail:
    '图 179 先脱开再反向，186 至 189 用不同的弹片或手柄控制脱扣。这里把它们归到一个开口槽模型，比较手动选择、脱开和反向重接三个状态，省略挂钩的锁定细节。',
  english: {
    title: 'Eccentric rod release',
    summary:
      'Lower the slotted eccentric rod to drive the valve pin back and forth. Raise the hook to stop the valve stem.',
    detail:
      'Fig. 179 disengages before reversing. Figs. 186 to 189 use different spring strips or handles to release the rod. A common open-slot model shows manual selection, disengagement and re-engagement in reverse. The hook latch is simplified.',
    aliases: {
      179: 'Engine reverser',
      186: 'Spring handle release',
      187: 'Straight handle release',
      188: 'Bent handle release',
      189: 'Short lever release',
    },
  },
  controls: [
    pick('状态', ['接合', '抬起', '反向']),
    range('偏心距', 0.291, 0.624, 0.003, 0.45),
    pick('手柄', ['直杆', '折杆', '短杆']),
  ],
  aliases: { 179: '单机换向机构', 186: '弹柄脱扣', 187: '直柄脱扣', 188: '弯柄脱扣', 189: '短杆脱扣' },
  presets: { 179: [2, 0.45, 0], 186: [0, 0.51, 1], 187: [1, 0.45, 0], 188: [1, 0.45, 1], 189: [1, 0.45, 2] },
  build(g, [mode, r, k]) {
    const h = -2.27,
      A = [-2.216, 0.032],
      L = 3.896
    bench(g, h, 8.358, 3.123)
    const w = crankDisk(g, A, r, h, -0.233, 0.829, r + 0.446)
    const rod = connecting(g, steel, L, 0.342)
    const hook = group(g)
    pin(hook, 0, 0, 0.226, 0.913)
    box(hook, brass, 0, 0, 0.713, 0.745, 0.234, 0.167)
    for (const x of [-0.223, 0.223]) box(hook, orange, x, -0.322, 0.713, 0.16, 0.531, 0.21)
    const valve = group(g)
    box(valve, iron, 0.993, 0, 0.11, 2.631, 0.206, 0.204)
    pin(valve, 0, 0, 0.206, 0.922, 0.125)
    Xguide(g, 2.984, -0.432, h, 0.11)
    const arm1 = arm(hook, k ? dark : iron, k === 2 ? 0.627 : 1.217, 0.877, 0.126, 0.134, {
      holes: [],
      flat: true,
    })
    arm1.rotation.z = k === 1 ? 0.755 : 1.57
    if (k === 1) rodX(hook, orange, 1.09, 0.834, 0.901, 0.087, 0.576)
    return {
      move(t) {
        const u = t + (mode === 2 ? PI : 0)
        w.rotation.z = u
        const P = xy(...A, r, u),
          y = mode === 1 ? 0.873 : 0,
          Q = [P[0] + sqrt(L ** 2 - (P[1] - y) ** 2), y]
        face(rod, P, Q)
        place(hook, Q)
        place(valve, [mode === 1 ? A[0] + L : Q[0], -0.432])
      },
      labels: [tag('偏心轮', w, 0, 0, 0.172, -1), tag('脱扣柄', arm1, 0.514, 0, 0.13)],
      metric: mode === 1 ? '已脱开' : '阀杆行程 ' + round(2 * r),
    }
  },
})
