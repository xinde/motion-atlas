import {
  model,
  range,
  group,
  PI,
  arm,
  bright,
  pin,
  place,
  slotted,
  teal,
  disc,
  iron,
  xy,
  sqrt,
  face,
  tag,
} from '../lib/solid.js'
import { panel } from '../lib/assemblies/exhibit.js'
import { rollingCrank } from '../lib/assemblies/planet-guide.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  classic: 26,
  classicTopic: 5,
  cat: '轮系',
  facets: {
    motion: ['旋转 → 直线', '旋转 → 间歇'],
    purpose: ['往复驱动', '分度'],
    scene: ['教学演示', '机床'],
    also: ['齿轮', '连杆'],
  },
  title: '内行星停歇滑块',
  type: '旋转 → 直线',
  desc: '行星轮反向自转，偏置销在一段行程内抵消行星架的前进量。',
  detail:
    '取内齿圈与行星轮的齿数比为四，连杆把偏置销的复合轨迹传给横滑块。停歇是近似的，参数过大会出现小回摆。',
  tryIt: [
    '在零度附近拖动相位，观察增大偏置量后是否出现回摆。',
    'Scrub around zero and increase the pin offset to look for a small reversal.',
  ],
  reading: [
    {
      label: 'Artobolevsky № 2508 · DMG-Lib',
      url: 'https://www.dmg-lib.org/dmglib/main/portal.jsp?id=19109023&mainNaviState=browsen.images.viewer',
    },
  ],
  english: {
    title: 'Planetary dwell slider',
    summary: 'A counter-rotating planet cancels much of the carrier motion near the end of a stroke.',
    detail:
      'The internal ring has four times as many teeth as the planet. A rod transfers the pin path to a horizontal slide. The dwell is approximate and excessive offset causes reversal.',
    keywords: 'hypotrochoid',
  },
  keywords: '内齿圈 行星曲柄 A2508 阿尔托博列夫斯基 Artobolevsky',
  angle: 53,
  controls: [range('偏置销半径', 0.21, 0.36, 0.01, 0.26), range('推杆长度', 3.36, 4.38, 0.01, 3.83)],
  build(g, [r, l]) {
    panel(g, 9.6, 4.65)
    const root = group(g, -1.92, 0, 0),
      planet = rollingCrank(root, 4, r, PI)
    const rod = arm(root, bright, l, 0.692, 0.118, 0.12, {
      bush: false,
      holes: [
        [0, 0, 0.071],
        [l, 0, 0.071],
      ],
    })
    const slide = group(root)
    pin(slide, 0, 0, 0.623, 0.968, 0.06)
    place(slotted(root, teal, 5, 0.895, 0.163, 0.115, 0, 5, 0.08, []), [1.64, 0])
    disc(root, iron, 6.64, 0.119, 0.417, 0.035, 0.834)
    let x
    return measured(
      t => {
        planet.move(t)
        const B = xy(...xy(0, 0, 1.29, t), -r, -3 * t)
        x = B[0] + sqrt(l * l - B[1] ** 2)
        face(rod, B, [x, 0])
        slide.position.x = x
      },
      '滑块坐标',
      () => x,
      '',
      tag('偏置曲柄销', planet.stud, 0, 0, 0.295, -1),
      tag('输出滑销', slide, 0, 0, 1)
    )
  },
})
