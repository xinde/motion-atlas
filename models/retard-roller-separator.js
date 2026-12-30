import { model, range, orange, teal, box, iron, dark, tag } from '../lib/solid.js'
import { panel, drum, pine, ceramic, rig } from '../lib/assemblies/exhibit.js'

export default model({
  refs: [],
  project: 41,
  modern: true,
  cat: '输送',
  facets: {
    motion: ['旋转 → 直线', '往复 → 步进'],
    purpose: ['进给', '分离与分拣'],
    scene: ['办公文具'],
    also: ['摩擦'],
  },
  title: '打印机单页分离',
  type: '旋转 → 直线',
  desc: '正向进纸辊与限扭反转辊配合，把多送的一张退回。',
  detail:
    '上辊带走顶页，存在叠页时下辊反向送回多余纸张。只余一张时下辊随纸转动。摩擦差改变退纸距离，纸厚有所夸大以便观察。',
  english: {
    title: 'Retard roller separator',
    summary: 'A retard roller returns extra sheets while the top one feeds forward.',
    detail:
      'With one sheet the lower roller follows the advancing page. With several it opposes the feed. Traction difference changes the return distance. Sheet thickness is exaggerated.',
  },
  keywords: '纸张数 摩擦差',
  angle: 96,
  controls: [range('进纸张数', 1, 4, 1, 3), range('分离摩擦差', 0.21, 0.69, 0.02, 0.47)],
  build(g, [n, grip]) {
    panel(g, 8.427, 3.65)
    const loose = (n - 1) * 0.116
    const top = drum(g, orange, 0, 0.743, 0.197, 0.667, 0.356)
    const bottom = drum(g, teal, 0, -0.698 - loose, 0.195, 0.623, 0.352)
    const sheets = Array.from({ length: n }, (_, i) =>
      box(g, i % 2 ? pine : ceramic, 0, -i * 0.116, 0.201, 3.491, 0.084, 0.352, 0.009)
    )
    for (let i = 0; i < 2; i++) {
      const x = i ? 3.183 : -2.727,
        y = i ? -0.233 : -loose - 0.223
      box(g, iron, x, y, 0.183, i ? 1.39 : 2.347, 0.278, 0.327)
      box(g, dark, x, y - 0.257, 0.178, 0.491, 0.317, 0.302)
    }
    return rig(
      (t, u) => {
        const feed = 3.037 * u,
          back = 1.523 * grip * u
        top.rotation.z = feed / 0.667
        bottom.rotation.z = (n > 1 ? back : -feed) / 0.623
        sheets.forEach((o, i) => (o.position.x = -1.08 + (i ? (-back * i) / (n - 1) : feed)))
      },
      tag('进纸辊', top, 0, 0.026, 0.262),
      tag('阻滞辊', bottom, 0, 0, 0.239, -1, 1),
      tag('顶页', sheets[0], 0.953, 0, 0.175)
    )
  },
})
