import { bearing, trio } from '../lib/transmission.js'
import { PI, TAU, min, mod, model, range, round, bench, pin, rodY, tag, dark } from '../lib/solid.js'

export default model({
  refs: [74],
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度', '动力传递'], scene: ['自动化'], also: ['齿轮'] },
  title: '缺齿锥轮分配器',
  type: '连续旋转 → 两路间歇',
  desc: '只在输入锥轮的一段圆周保留轮齿。它们依次经过左右齿轮，让两根输出轴交替转动。',
  detail:
    '两边各得到一段运动和一段停歇。调节连续齿数，可以比较两次拨动之间停留的时间。本例着重展示啮合顺序，省略止回机构。',
  english: {
    title: 'Segmented bevel drive',
    summary:
      'Only part of the input bevel gear has teeth. They engage the left and right gears in turn, alternating the outputs.',
    detail:
      'Each shaft alternates between motion and rest. Change the number of consecutive teeth and compare the pause between advances. The model focuses on the order of engagement and omits the backstop.',
  },
  controls: [range('保留齿数', 2, 9, 1, 6, ' 齿'), range('完整齿数', 20, 30, 2, 24, ' 齿')],

  build(g, [k, n]) {
    const h = -1.58
    bench(g, h, 5.934, 3.236)
    const { l, r, upright, w, A, B } = trio(g, n, 2.27 / n, { cut: i => i < k })
    for (const [i, ax] of [
      [-1, A],
      [1, B],
    ]) {
      bearing(g, i * 2.184, 0, h)
      pin(ax, 0, 0, 0.333, 2.563)
    }
    rodY(g, dark, 0, (h + 0.412) / 2, 0, 0.105, 0.412 - h)
    const advance = a => {
      const u = a + ((k + 0.5) * TAU) / n
      return (Math.floor(u / TAU) * (k + 2) * TAU) / n + min(mod(u), ((k + 2) * TAU) / n)
    }
    return {
      move(t) {
        upright.rotation.z = t
        r.rotation.z = PI + PI / n - advance(t) + ((k + 0.5) * TAU) / n
        l.rotation.z = PI / n - advance(t - PI) + ((k + 0.5) * TAU) / n
      },
      labels: [tag('缺齿轮', upright, 0, 0, w + 0.183), tag('左输出轮', l, 0, 0, w + 0.11, -1)],
      metric: '单侧转过 ' + round(((k + 2) * 360) / n) + '°',
    }
  },
})
