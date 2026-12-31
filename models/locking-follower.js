import { model, range, mod, deg, smooth, PI, pin, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { diskFollower, crosshead, journalRoll } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 85,
  classicTopic: 9,
  cat: '间歇',
  facets: { motion: ['旋转 → 间歇'], purpose: ['分度'], scene: ['教学演示', '自动化'], also: ['凸轮'] },
  title: '凹口长停歇凸轮',
  type: '旋转 → 间歇',
  desc: '滚子掠过长圆弧时保持不动，到凹口后快降慢升。',
  detail: '以直动滑架替代摆臂，轮廓按平滑分段行程生成。锁止段只表示位置保持，回程假设持续预压。',
  tryIt: ['反向播放，观察升降先后和速度。', 'Reverse playback and compare rise and fall speeds.'],
  reading: [
    {
      label: 'Artobolevsky № 3015 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25945023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Recess dwell cam',
    summary: 'A long circular sector precedes a quick drop and slow rise.',
    detail:
      'A translating slide replaces the rocker. A smoothed piecewise lift law defines the recess. Preload maintains contact. Dwell represents position only.',
    keywords: '',
  },
  keywords: 'A3015 阿尔托博列夫斯基 Artobolevsky',
  angle: 290,
  controls: [range('凹口深度', 0.23, 0.39, 0.01, 0.34), range('停歇角', 112, 169, 1, 147, '°')],
  build(g, [a, b]) {
    panel(g, 4.68, 4.35)
    const f = t => {
      const u = mod(t) / ((360 - b) * deg)
      return 1.37 - a * (u > 1 ? 0 : u < 0.34 ? smooth(u / 0.34) : smooth((1 - u) / 0.66))
    }
    const rotor = diskFollower(g, u => f(PI / 2 - u), 0.139, 0.253),
      head = crosshead(g, 1.87, 1.18, 0.91, 0.635),
      roll = journalRoll(head, 0, 0.253, 0.139, 0.163)
    pin(g, 0, 0, 0, 0.371, 0.062)
    return measured(
      t => {
        head.position.y = f(t)
        rotor.rotation.z = t
        roll.rotation.z = -t / 0.139
      },
      '从动件高度',
      () => head.position.y,
      '',
      tag('凹口凸轮', rotor, -0.8, 0, 0.372, -1),
      tag('随动滚子', roll)
    )
  },
})
