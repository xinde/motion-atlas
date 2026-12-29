import { PI, sin, cos, atan2, round, model, pick, range, bench, post, tag, iron, orange } from '../lib/solid.js'
import { lobed, centerline } from '../lib/pitch.js'

export default model({
  refs: [30, 33],
  cat: '齿轮',
  facets: { motion: ['旋转 → 旋转'], purpose: ['变速'], scene: ['机床', '自动化'] },
  title: '非圆齿轮传动',
  type: '匀速旋转 → 周期变速',
  desc: '齿轮中心距保持不变，接触位置却会向两边移动。从动轮周期性地加速再减速。',
  detail:
    '图 30 是印刷机中的方形轮，图 33 是椭圆轮。为保持定轴滚动，这里用二叶和四叶共轭节曲线近似这两种轮廓，沿节线按等弧长排齿。两轮每转一圈回到原相位，瞬时转速并不相等。',
  english: {
    title: 'Noncircular gears',
    summary:
      'The shafts stay a fixed distance apart, but the contact point shifts and the driven gear speeds up and slows down.',
    detail:
      'Fig. 30 shows a square gear for a printing press and Fig. 33 an elliptical gear. Four-lobed and two-lobed conjugate pitch curves approximate these profiles so they can roll together on fixed axes. Teeth sit at equal distances along each curve. The gears return to their starting phase after a full turn even though their instantaneous speeds differ.',
    aliases: { 30: 'Rounded square gears', 33: 'Elliptical gears' },
    keywords: 'rectangular gears|variable speed',
  },
  controls: [
    pick('节曲线', ['圆角方形', '椭圆形']),
    range('变速幅度', 3, 13, 1, 11, '%'),
    pick('排齿密度', ['32 齿', '40 齿']),
  ],
  presets: { 33: [1, 11, 0] },
  aliases: { 30: '圆角方形齿轮', 33: '椭圆齿轮' },
  keywords: '矩形 变速 非圆',
  build(g, [kind, v, f]) {
    const k = kind ? 2 : 4,
      n = 32 + 8 * f,
      e = v / (kind ? 66 : 116),
      D = 3.337
    const curve = centerline(u => (D * 0.5 * (1 - e * e)) / (1 + e * cos(k * u)))
    const h = -2.382
    bench(g, h, 7.761)
    for (const x of [-D / 2, D / 2]) post(g, x, 0, h, -0.816, 0.311)
    const A = lobed(g, -D / 2, 0, 0, curve, n, orange)
    const B = lobed(g, D / 2, 0, 0, curve, n, iron, 0.5)
    return {
      move(t) {
        const u = t * k
        const phi = t - (2 * atan2(e * sin(u), 1 + e * cos(u))) / k
        A.rotation.z = t
        B.rotation.z = PI - PI / k - phi
      },
      labels: [tag('输入轮', A, 0, 0, 0.391, -1), tag('变速轮', B, 0, 0, 0.391)],
      metric: '每圈 ' + k + ' 次加速 · 峰值速比 ' + round((1 + e) / (1 - e)),
    }
  },
})
