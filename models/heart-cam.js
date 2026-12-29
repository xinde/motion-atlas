import {
  PI,
  cos,
  acos,
  group,
  box,
  bench,
  post,
  pin,
  guide,
  tag,
  model,
  range,
  pick,
  round,
  orange,
  steel,
  paint,
} from '../lib/solid.js'
import { groovedDisk, cam, polar, rollerHeight, roller } from '../lib/cam.js'

export default model({
  refs: [96, 97],
  cat: '凸轮',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动'], scene: ['自动化', '纺织与缝纫'] },
  title: '心形凸轮',
  type: '匀速旋转 → 往复推移',
  desc: '随着心形轮廓的半径增大，滚子向外移动。过了最远点，滚子沿另一侧回到起点。',
  detail:
    '沿径向均匀改变半径，可以让往程与回程的大部分区间保持近似匀速。尖角处做了圆滑过渡。槽式结构从内外两侧约束滚子，外缘结构则需靠外力保持接触。',
  english: {
    title: 'Heart cam',
    summary:
      'The roller moves outward as the heart cam’s radius grows. Past the high point, it returns along the other flank.',
    detail:
      'A uniform change in radius per degree keeps the speed nearly constant through much of each stroke. The corners are rounded for a smooth transition. A groove confines the roller on both sides. An external cam needs a separate force to maintain contact.',
    aliases: { 96: 'Heart cam profile', 97: 'Grooved heart cam' },
  },
  controls: [pick('约束', ['外缘', '闭合槽']), range('升程', 0.47, 1.23, 0.01, 1.06)],
  aliases: { 96: '心形外凸轮', 97: '心形槽凸轮' },
  presets: { 97: [1, 1.06] },
  angle: 127,
  build(g, [k, h]) {
    const x = -1.016,
      b = -2.432,
      R = 0.719,
      q = 0.129
    const law = a => R + (h * (acos(0.971 * cos(a)) - acos(0.971))) / (PI - 2 * acos(0.971))
    const pts = polar(law, 384)
    bench(g, b, 6.945, 3.115)
    post(g, x, 0, b, -0.827, 0.326)
    const disk = k ? groovedDisk(g, x, 0, 0, R + h + 0.365, pts, q + 0.013) : cam(g, x, 0, 0, pts)
    const slide = group(g),
      roll = roller(slide, 0, 0, 0.042, q)
    pin(slide, 0, 0, -0.092, 0.614, 0.056)
    box(slide, steel, 1.331, 0, 0.456, 2.881, 0.218, 0.166)
    box(slide, orange, 2.829, 0, 0.456, 0.109, 0.382, 0.317)
    guide(g, 1.817, 0, 0.456, 0.54, 0.248, 0.191)
    box(g, paint, 1.817, b / 2 - 0.104, 0.456, 0.516, -b - 0.208, 0.51)
    return {
      move(t) {
        disk.rotation.z = t
        slide.position.x = x + (k ? law(t) : rollerHeight(pts, t + PI / 2, 0, q))
        roll.rotation.z = k ? -t : (-t * (R + 0.5 * h)) / q
      },
      labels: [tag('心形轮', disk, -0.997, 0, 0.221, -1), tag('滚子', slide, 0, 0, 0.698)],
      metric: '名义升程 ' + round(h),
    }
  },
})
