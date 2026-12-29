import {
  TAU,
  sin,
  cos,
  asin,
  round,
  group,
  model,
  pick,
  range,
  bench,
  rodY,
  box,
  tag,
  steel,
  iron,
  bright,
} from '../lib/solid.js'
import { crankDisk, Yguide } from '../lib/linkage.js'
import { groovedDisk } from '../lib/cam.js'

export default model({
  refs: [146, 354],
  cat: '连杆',
  facets: {
    motion: ['旋转 → 直线'],
    purpose: ['往复驱动', '行程调节'],
    scene: ['自动化', '发动机'],
    also: ['凸轮'],
  },
  title: '闭槽横头机构',
  type: '旋转运动 → 直线往复',
  desc: '曲柄销在封闭的槽里循环移动，槽形决定滑框上升和下降时的速度。',
  detail:
    '把滑框的预期位移从圆形销轨迹中减去，就是销相对滑框的轨迹。沿它开槽，可以定制往复规律。图 354 接近等速往复，转折点经过圆滑处理。',
  english: {
    title: 'Grooved crosshead',
    summary:
      'A crankpin circulates inside a closed groove. The groove profile sets the speed of the crosshead on both strokes.',
    detail:
      'Subtract the desired slide displacement from the circular path of the pin to obtain its path relative to the slide. Cutting a groove along this path gives the chosen motion. Fig. 354 approximates constant speed in both directions, with smooth reversals.',
    aliases: { 146: 'Closed-slot slide', 354: 'Uniform crosshead drive' },
  },
  controls: [pick('位移规律', ['正弦', '近似等速']), range('曲柄半径', 0.891, 1.521, 0.005, 1.221)],
  aliases: { 146: '闭槽滑框', 354: '匀速槽形横头' },
  presets: { 354: [1, 1.311] },
  build(g, [k, r]) {
    const h = -3.836,
      y = -0.297
    bench(g, h, 6.286, 3.657)
    const wheel = crankDisk(g, [0, y], r, h, -0.378, 0.891)
    const travel = t => r * 0.614 * (k ? asin(0.938 * sin(t)) / asin(0.938) : sin(t))
    const pts = Array.from({ length: 370 }, (_, i) => {
      const t = (TAU * i) / 370
      return [r * cos(t), r * sin(t) - travel(t)]
    })
    const slide = group(g)
    // Both lips sit in front of the pin's shoulder, the retaining plate
    // covers the gap from the opposite face only.
    const ringPart = groovedDisk(slide, 0, 0, 0.362, r + 0.351, pts, 0.119, 0.243)
    const back = ringPart.children[2]
    ringPart.remove(back)
    back.geometry.dispose()
    for (const i of [0, 1]) ringPart.children[i].scale.y = 1
    box(slide, steel, 0, 0, 0.756, 0.177, 2 * (r + 0.345), 0.171)
    box(slide, steel, 0, 0, 0.554, 0.178, 0.378, 0.172)
    for (const i of [-1, 1]) box(slide, iron, 0, (r + 0.232) * i, 0.573, 0.223, 0.166, 0.223)
    for (const i of [-1, 1]) {
      rodY(slide, bright, i * (r + 0.682), 0, 0.381, 0.092, 4.691)
      box(slide, iron, i * (r + 0.437), 0, 0.378, 0.514, 0.219, 0.224)
      Yguide(g, i * (r + 0.682), -1.725, h, 0.381, i)
    }
    return {
      move(t) {
        wheel.rotation.z = t
        slide.position.y = y + travel(t)
      },
      labels: [tag('槽框', slide, -r, 0.251, 0.495, -1), tag('曲柄销', wheel, r, 0, 1.034)],
      metric: '行程 ' + round(1.228 * r),
    }
  },
})
