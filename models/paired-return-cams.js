import { model, range, cos, PI, orange, brass, pin, box, teal, iron, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { crosshead, diskFollower, journalRoll } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 83,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['教学演示', '自动化'] },
  title: '主回程共轭双凸轮',
  type: '旋转 → 直线',
  desc: '前后两个凸轮分别负责推升和强制回程。',
  detail: '为同一滑架合成相反的滚心位移，两端滚子的中心距保持不变。滚子自转按平均半径示意。',
  tryIt: ['从侧面看滚子如何分工。', 'Orbit sideways to distinguish the two contacts.'],
  reading: [
    {
      label: 'Artobolevsky № 3131 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25508023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Conjugate return cams',
    summary: 'Separate cams provide lift and positive return.',
    detail:
      'Complementary pitch curves keep both rollers at fixed spacing on one crosshead. Roller spin uses the mean radius.',
    keywords: '',
  },
  keywords: 'A3131 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('基圆参数', 1.04, 1.23, 0.01, 1.15), range('升程幅值', 0.16, 0.31, 0.01, 0.24)],
  build(g, [a, b]) {
    panel(g, 4.98, 6.01)
    const law = t => b * cos(2 * t),
      head = crosshead(g),
      cams = [-1, 1].map((s, i) =>
        diskFollower(g, u => a + s * law(PI / 2 - u), 0.147, 0.166 + i * 0.336, i ? orange : brass)
      )
    pin(g, 0, 0, 0.002, 0.713, 0.061)
    box(head, teal, 0, 0, 0.911, 0.19, 2 * a + 0.238, 0.143)
    box(head, brass, 0, -a - 0.495, 0.339, 0.18, 1.14, 0.117)
    box(head, teal, 0, -a - 0.495, 0.905, 0.16, 1.14, 0.124)
    box(head, iron, 0, -a - 0.974, 0.619, 0.142, 0.168, 0.438)
    const rolls = [-1, 1].map((s, i) =>
      journalRoll(head, s * a, 0.166 + i * 0.336, 0.147, 0.057 + i * 0.336, i ? 0.91 : 0.408)
    )
    return measured(
      t => {
        head.position.y = law(t)
        cams.forEach((o, i) => {
          o.rotation.z = t
          rolls[i].rotation.z = (-t * a) / 0.147
        })
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('回程轮', cams[0], -0.69, 0, 0.291, -1),
      tag('主凸轮', cams[1], 0.71, 0, 0.601)
    )
  },
})
