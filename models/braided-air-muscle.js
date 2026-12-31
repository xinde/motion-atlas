import {
  model,
  range,
  cos,
  deg,
  bench,
  group,
  rodY,
  paint,
  dark,
  brass,
  teal,
  TAU,
  bright,
  orange,
  sqrt,
  sin,
  acos,
  tag,
} from '../lib/solid.js'
import { cord } from '../lib/bands.js'
import { measured } from '../lib/assemblies/instruments.js'

export default model({
  refs: [],
  curiosity: 20,
  cat: '气动',
  facets: {
    motion: ['柔性变形', '直线 → 直线'],
    purpose: ['增力', '行程调节'],
    scene: ['机器人', '自动化'],
    also: ['弹性结构'],
  },
  title: '编织气动人工肌肉',
  type: '柔性变形',
  desc: '给网套里的软管充气，管身变粗，却把两端拉近了。',
  detail:
    '两族纤维以相反旋向交织。假设每根纤维长度和圈数固定，圆周方向的纤维变长就要让出轴向长度。端部采用理想圆柱边界，滑杆控制几何收缩量，不换算压力或拉力。',
  tryIt: [
    '把进度拖到最大收缩处，比较不同起始编织角下的半径。拉近视角看两族纤维交替压在上面。',
    'Scrub to maximum contraction and compare radii at different braid angles. Zoom in to see the strands cross over and under.',
  ],
  reading: [
    {
      label: 'Chou and Hannaford · McKibben muscles (1996)',
      url: 'https://bdml.stanford.edu/twiki/pub/HSR/HumanSafeRobot/ChouHannaford96.pdf',
    },
  ],
  english: {
    title: 'McKibben air muscle',
    summary: 'Inflating a tube inside a braided sleeve draws its ends together.',
    detail:
      'Two families of helical fibers wind in opposite directions. Each keeps its length and turn count. The ends use an ideal cylindrical boundary. The slider controls contraction directly without a pressure or force calculation.',
    keywords: 'McKibben|artificial muscle|braided sleeve',
  },
  keywords: '麦基宾 网套 气动肌肉',
  angle: 109,
  controls: [range('起始编织角', 24, 38, 1, 29, '°'), range('最大缩短率', 8, 23, 1, 18, '%')],
  build(g, [angle, shorten]) {
    const H = 4.383,
      L = H / cos(angle * deg),
      turns = 1.118,
      y = -2.148,
      N = 10
    bench(g, -2.628, 4.277, 3.933)
    const top = group(g)
    rodY(g, paint, 0, y - 0.239, 0, 1.114, 0.439)
    rodY(top, dark, 0, 0.168, 0, 1.038, 0.298)
    rodY(top, brass, 0, 0.537, 0, 0.271, 0.451)
    const liner = rodY(g, teal, 0, 0, 0, 1, 1)
    const strands = []
    for (const s of [-1, 1])
      for (let k = 0; k < N; k++) {
        const a = (k * TAU) / N
        strands.push({ s, a, o: cord(g, s > 0 ? bright : orange, 0.016, 134, 6) })
      }
    return measured(
      (t, u) => {
        const h = H * (1 - (shorten * u) / 100),
          r = sqrt(L * L - h * h) / (turns * TAU)
        top.position.y = y + h
        liner.position.y = y + h / 2
        liner.scale.set(r - 0.056, r - 0.056, h - 0.047)
        for (const { s, a, o } of strands)
          o.setPath(v => {
            const phi = TAU * turns * v
            const R = r + s * 0.023 * cos(N * phi)
            return [R * cos(a + s * phi), y + h * v, R * sin(a + s * phi)]
          })
      },
      '当前编织角',
      () => acos((top.position.y - y) / L) / deg,
      '°',
      tag('编织网套', strands[0].o, -0.194, -0.526, 0.524, -1),
      tag('活动接头', top, 0.17, 0.551, 0.217),
      tag('固定接头', g, 0.839, y - 0.164, 0.433, 1, 1)
    )
  },
})
