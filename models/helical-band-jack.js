import {
  model,
  range,
  bench,
  rodY,
  dark,
  teal,
  steel,
  orange,
  TAU,
  cos,
  sin,
  group,
  iron,
  brass,
  bright,
  paint,
  box,
  tag,
} from '../lib/solid.js'
import { washerY } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 18,
  cat: '螺旋',
  facets: {
    motion: ['旋转 → 直线', '空间复合运动'],
    purpose: ['升降', '折叠与展开'],
    scene: ['起重搬运', '建筑与家具'],
    also: ['折展结构'],
  },
  title: '双钢带螺旋升降柱',
  type: '旋转 → 直线',
  desc: '两卷很薄的钢带，一卷平放、一卷立放，沿螺旋线相接后升成圆柱。',
  detail:
    '橙色立带形成筒壁，银色平带从侧缘承托相邻的立带。下方分别示意平面卷带和层叠带仓。台面保持方向不变，每多释放一圈就多升高一个螺距。啮合细节和下端的转接区作了简化。',
  tryIt: [
    '从斜上方观察立带的边缘，改变螺距。转到正面，比较相同圈数下的总升程。',
    'Inspect the seam from above. Change the pitch, then compare total lift in Front view at the same turn count.',
  ],
  reading: [
    { label: 'US 7213796 · Interlocking bands', url: 'https://patents.google.com/patent/US7213796B2/en' },
  ],
  english: {
    title: 'Helical band lift',
    summary: 'Two thin strips fed on edge and flat build a helical column.',
    detail:
      'The upright strip forms the wall. The flat strip supports its edges. The lower magazines illustrate coiled and stacked storage. One turn adds one pitch without rotating the load. The feed transition and lock profiles are simplified.',
    keywords: 'Spiralift|interlocking bands',
  },
  keywords: '互锁带 舞台升降 卷带柱',
  angle: 111,
  controls: [range('成柱螺距', 0.38, 0.63, 0.01, 0.53), range('释放圈数', 4, 8, 1, 6)],
  build(g, [pitch, n]) {
    bench(g, -2.688, 6.036, 5.599)
    rodY(g, dark, 0, -2.466, 0, 2.28, 0.378)
    const base = -1.46,
      R = 1.339
    washerY(g, teal, 0, -1.928, 0, 1.721, 1.474, 0.624)
    for (let i = 0; i < 8; i++) washerY(g, steel, 0, -2.203 + i * 0.081, 0, 1.441, 1.203, 0.069)
    const store = gridSurface(g, orange, 187, 1)
    store.reshape((u, v) => {
      const angle = TAU * 3.35 * u,
        r = 1.769 + u * 0.418
      return [r * cos(angle), -2.254 + v * 0.508, r * sin(angle)]
    })
    const turntable = group(g)
    washerY(turntable, iron, 0, base - 0.044, 0, 1.811, 1.173, 0.121)
    rodY(turntable, brass, 1.652, 0.051 + base, 0, 0.086, 0.083)
    const wall = gridSurface(g, orange, n * 48, 1)
    const seam = gridSurface(g, bright, n * 48, 4)
    const table = group(g)
    rodY(table, paint, 0, 0.128, 0, 1.91, 0.207)
    box(table, teal, 0, 0.321, 0, 2.334, 0.159, 2.119)
    return measured(
      (t, u) => {
        const h = 2 + n * u
        table.position.y = base + h * pitch + 0.052
        turntable.rotation.y = h * TAU
        function surface(v, f, r) {
          const a = TAU * (v - 1) * (h - 1)
          return [r * cos(a), base + 0.056 + pitch * (v * (h - 1) + f), r * sin(a)]
        }
        wall.reshape((v, w) => surface(v, 0.029 / pitch + w * (1 - 0.058 / pitch), R))
        seam.reshape((v, w, i, j) =>
          surface(v, (j === 1 || j === 2 ? 0.023 : -0.023) / pitch, R + (j === 2 || j === 3 ? 0.088 : -0.088))
        )
      },
      '累计升程',
      () => table.position.y - base - 2 * pitch - 0.052,
      '',
      tag('平带支承边', seam, R, base + 0.106, 0),
      tag('立带卷仓', store, -1.958, -1.747, 0.233, -1),
      tag('升降台面', table, 0.751, 0.302, 0.655)
    )
  },
})
