import {
  PI,
  TAU,
  cos,
  sin,
  mod,
  floor,
  dist,
  smooth,
  xy,
  angle,
  place,
  range,
  model,
  group,
  bench,
  post,
  disc,
  pin,
  pulley,
  box,
  tag,
  steel,
  orange,
  iron,
  brass,
} from '../lib/solid.js'
import { polar, groovedDisk } from '../lib/cam.js'
import { connecting } from '../lib/linkage.js'

export default model({
  refs: [217, 218],
  cat: '凸轮',
  facets: {
    motion: ['旋转 → 间歇', '旋转 → 摆动'],
    purpose: ['进给', '换向'],
    scene: ['纺织与缝纫'],
    also: ['间歇'],
  },
  title: '精梳机间歇送辊',
  type: '凸轮往复 → 退回与进给',
  desc: '心形槽驱动摆杆。送辊先后退三分之一圈，再前进三分之二圈，随后停下等待下一次送入。',
  detail:
    '图 217 是输入凸轮，218 是同一机构的输出轮和拨钩。橙色盘上的槽分三段，最后一段让拨杆回到初始位置而滚筒保持不动。模型把拨钩和中间连杆展开在正面便于观察。',
  english: {
    title: 'Intermittent combing feed',
    summary:
      'A heart-shaped groove rocks a lever. The feed roller backs up a third of a turn, advances two thirds and waits.',
    detail:
      'Fig. 217 shows the input cam. Fig. 218 shows the output wheel and catch of the same mechanism. The groove in the orange disc has three sections. The last resets the lever while the roller stays still. The catch and intermediate link are visible at the front.',
    aliases: { 217: 'Combing cam', 218: 'Combing feed catch' },
  },
  controls: [range('停歇占比', 16, 42, 1, 26, '%'), range('辊径', 1.338, 2.591, 0.001, 2.123)],
  views: { 217: '正面', 218: '立体' },
  angles: { 218: 190 },
  aliases: { 217: '精梳心形凸轮', 218: '精梳槽轮拨钩' },
  build(g, [v, D]) {
    const x = -1.83,
      X = 1.986,
      H = -2.347
    bench(g, H, 7.984, 3.824)
    for (const q of [x, X]) post(g, q, 0, H, -1.217, 0.926)
    const stop = 1 - v / 100
    const law = u =>
      u < stop / 3
        ? -smooth((u * 3) / stop)
        : u < stop
          ? -1 + 2 * smooth(((u - stop / 3) * 1.5) / stop)
          : 1 - smooth((u - stop) / (1 - stop))
    const curve = polar(t => 1.15 + 0.442 * law(mod(-t) / TAU), 500)
    const cam = groovedDisk(g, x, 0, 0, 1.9, curve, 0.102)
    const roller = pulley(g, X, 0, -0.216, D / 2, iron, 0.831, 6)
    for (let j = 0; j < 6; j++)
      disc(roller, brass, D * 0.409 * cos((j * PI) / 3), D * 0.409 * sin((j * PI) / 3), 0.465, 0.082, 0.11)
    const lever = connecting(g, orange, 1.004, 0.598)
    lever.position.x = X
    const tie = group(g)
    const stem = box(tie, steel, 0, 0, 0.442, 1, 0.154, 0.137)
    disc(lever, brass, 1.004, 0, -0.16, 0.088, 0.237)
    const stud = pin(g, 0, 0, -0.126, 0.548, 0.074)
    return {
      move(t) {
        const u = mod(t) / TAU,
          f = law(u)
        cam.rotation.z = t
        lever.rotation.z = PI + (f * TAU) / 3
        roller.rotation.z = ((floor(t / TAU) + (u < stop ? f : 1)) * TAU) / 3
        const p = [x + 1.15 + 0.442 * f, 0],
          q = xy(X, 0, 1.004, lever.rotation.z)
        place(stud, p)
        place(tie, p, angle(p, q))
        stem.scale.x = dist(p, q) - 0.201
        stem.position.x = dist(p, q) / 2
      },
      labels: [tag('心形槽', cam, -1.16, 0.784, 0.152, -1), tag('送辊', roller, 0, 0, 0.417)],
      metric: '每周期净进给 120°',
    }
  },
})
