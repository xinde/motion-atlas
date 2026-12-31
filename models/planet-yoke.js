import {
  model,
  range,
  pick,
  deg,
  group,
  PI,
  place,
  slotted,
  teal,
  rodX,
  bright,
  box,
  iron,
  ring,
  brass,
  cos,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { rollingCrank } from '../lib/assemblies/planet-guide.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 31,
  classicTopic: 5,
  cat: '轮系',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['行程调节', '往复驱动'],
    scene: ['教学演示', '机床'],
    also: ['连杆', '齿轮'],
  },
  title: '转径行星调程轭',
  type: '旋转 → 直线',
  desc: '让内滚节圆上的销沿倾斜直径走直线，再用槽轭只取其中一个分量。',
  detail:
    '行星轮半径等于齿圈的一半。调整曲柄销相对于齿轮的安装角，直线随之转动，滑轭行程等于直径在导向上的投影长度。',
  tryIt: [
    '让直径水平，再切换到竖直输出，看销如何在槽内空走。',
    'Set the diameter horizontal and choose vertical output to see the pin slide without driving the yoke.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 2464 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/imagesViewer_content.jsp?id=19058023&skipSearchBar=1',
    },
  ],
  english: {
    title: 'Adjustable planetary yoke',
    summary: 'A planet pin traverses an inclined diameter and the yoke selects one component.',
    detail:
      'The planet radius is half the ring radius. Reindexing the pin rotates the straight path. The yoke stroke equals the diameter projected on the guide.',
    keywords: 'planetary scotch yoke',
  },
  keywords: '调程 A2464 阿尔托博列夫斯基 Artobolevsky',
  angle: 143,
  controls: [range('直径倾角', 0, 66, 1, 34, '°'), pick('轭架导向', ['水平', '竖直'], 0)],
  build(g, [theta, h]) {
    panel(g, 5.34, 5.34)
    const u = theta * deg,
      planet = rollingCrank(g, 2, 0.86, 2 * u),
      stage = group(g)
    stage.rotation.z = (h * PI) / 2
    const slide = group(stage)
    place(slotted(slide, teal, 4.33, 0.695, 0.163, 0.124, 0.32, 4.01, 0.079, []), [0, -2.165], PI / 2)
    for (const sign of [-1, 1]) {
      const y = sign * 2.166
      rodX(stage, bright, 0, y, 0.251, 0.073, 4.64)
      for (const s of [-1, 1]) box(stage, iron, s * 2.37, y, 0.202, 0.117, 0.272, 0.401)
      ring(slide, brass, 0, y, 0.251, 0.156, 0.085, 0.43, 0.008).rotation.y = PI / 2
      box(slide, iron, 0, y, 0.519, 0.23, 0.213, 0.236)
    }
    return measured(
      t => {
        planet.move(t)
        slide.position.x = 1.72 * cos(t - u) * cos(u - stage.rotation.z)
      },
      '输出坐标',
      () => slide.position.x,
      '',
      tag('行星曲柄销', planet.stud, 0, 0, 0.31, -1),
      tag('调程滑轭', slide, 0, -1.86, 0.765)
    )
  },
})
