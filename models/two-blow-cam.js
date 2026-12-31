import { model, range, sin, PI, pin, coil, brass, box, iron, rodY, steel, orange, tag } from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { diskFollower, crosshead, journalRoll } from '../lib/assemblies/follower-board.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 84,
  classicTopic: 9,
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['增力'], scene: ['教学演示', '金属加工'], also: ['弹性结构'] },
  title: '双峰储能锤',
  type: '旋转 → 直线',
  desc: '双峰凸轮周期性抬锤并压缩回位簧。',
  detail: '用光滑双峰限制回落速度，省略离面冲击，只比较锤头和弹簧的行程，滚子转角作示意。',
  tryIt: ['观察连续两次压簧的间隔。', 'Compare the intervals between spring compressions.'],
  reading: [
    {
      label: 'Artobolevsky № 3147 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=25524023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Twin-lobe spring hammer',
    summary: 'Twin lobes raise a hammer and compress a spring.',
    detail:
      'Smooth return replaces free impact. The model compares spring and ram travel only. Roller spin is illustrative.',
    keywords: '',
  },
  keywords: 'A3147 阿尔托博列夫斯基 Artobolevsky',
  angle: 52,
  controls: [range('凸峰升程', 0.24, 0.43, 0.01, 0.34), range('锤杆长度', 0.4, 0.69, 0.01, 0.52)],
  build(g, [a, b]) {
    panel(g, 5.87, 5.74)
    const lift = t => 0.98 + a * sin(t) ** 2,
      rotor = diskFollower(g, u => lift(PI / 2 - u), 0.164, 0.213),
      head = crosshead(g, 2.55, 1.16, 0.91, 1.26)
    pin(g, 0, 0, 0, 0.38, 0.062)
    const roll = journalRoll(head, 0, 0.213, 0.164, 0.119),
      spring = coil(g, brass, [0, 0, 0], [0, 1, 0], 0.182, 0.027, 7)
    box(g, iron, 0, 2.62, 0.486, 0.652, 0.184, 0.97)
    rodY(head, steel, 1.66, -0.86 - b / 2, 0.91, 0.083, 1.72 + b)
    box(head, orange, 1.66, -1.75 - b, 0.91, 0.59, 0.356, 0.4)
    return measured(
      t => {
        rotor.rotation.z = t
        roll.rotation.z = -t / 0.164
        head.position.y = lift(t)
        spring.join([0, head.position.y + 0.115, 0.91], [0, 2.489, 0.91])
      },
      '锤头高度',
      () => head.position.y - 1.75 - b,
      '',
      tag('回位簧', g, 0, 2, 0.91, -1),
      tag('锤头', head, 1.66, -1.75 - b, 0.91)
    )
  },
})
