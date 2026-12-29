import {
  TAU,
  cos,
  sin,
  group,
  bench,
  post,
  pin,
  bore,
  ring,
  disc,
  model,
  range,
  round,
  tag,
  steel,
  dark,
  bright,
  orange,
  brass,
} from '../lib/solid.js'

export default model({
  refs: [270],
  cat: '支承',
  facets: {
    motion: ['旋转 → 旋转', '空间复合运动'],
    purpose: ['导向与支承'],
    scene: ['汽车', '机床', '工业传动'],
  },
  title: '滚柱轴承',
  type: '外圈转动 → 滚柱复合运动',
  desc: '内圈固定，每根滚柱沿轨道公转时还在自转。保持架让它们始终均匀分开。',
  detail:
    '比较橙色外圈和滚柱端面的标记。按内外滚道均无滑动的条件，滚柱中心线速度等于外圈接触点线速度的一半。外圈转一圈时，保持架会转过半圈多一点。',
  english: {
    title: 'Roller bearing',
    summary: 'Each roller spins as it orbits the fixed inner race. The cage keeps the rollers evenly spaced.',
    detail:
      'Compare the marks on the orange outer race and the roller ends. With no slip at either race, each roller center travels at half the surface speed of the outer race. The cage turns slightly more than half a turn per revolution of the outer race.',
  },
  controls: [range('滚柱数', 6, 10, 1, 8, ' 个'), range('滚柱半径', 0.239, 0.419, 0.005, 0.369)],

  build(g, [n, r]) {
    const R = 1.472,
      h = -2.498
    bench(g, h, 5.413, 3.096)
    post(g, 0, 0, h, -1.161, 0.963, 0.104, 0.619)
    ring(g, dark, 0, 0, 0, R - r - 0.008, bore, 0.847)
    ring(g, steel, 0, 0, 0.447, R - r - 0.094, 0.262, 0.047)
    const outer = ring(g, orange, 0, 0, 0, R + r + 0.288, R + r + 0.006, 0.863)
    disc(outer, steel, R + r + 0.139, 0, 0.44, 0.066, 0.036)
    const holder = group(g)
    ring(holder, brass, 0, 0, -0.55, R + 0.188, R - 0.171, 0.133)
    const rolls = Array.from({ length: n }, (_, i) => {
      const [x, y] = [R * cos((TAU * i) / n), R * sin((TAU * i) / n)]
      pin(holder, x, y, -0.651, 0.559, 0.069)
      const p = ring(holder, bright, x, y, 0, r, 0.078, 0.867, 0.019)
      disc(p, dark, r * 0.584, 0, 0.442, 0.051, 0.017, 18)
      return p
    })
    return {
      move(t) {
        const u = ((R + r) * t) / (2 * R)
        holder.rotation.z = u
        outer.rotation.z = t
        rolls.forEach(o => (o.rotation.z = (u * R) / r - u))
      },
      labels: [tag('滚柱', rolls[0], 0, 0, 0.631), tag('外圈', outer, -R - r - 0.159, 0, 0.46, -1)],
      metric: '保持架转速比 ' + round((R + r) / (2 * R), 3),
    }
  },
})
