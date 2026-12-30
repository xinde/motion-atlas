import {
  model,
  range,
  bench,
  group,
  rodX,
  dark,
  iron,
  teal,
  PI,
  cos,
  sin,
  ring,
  brass,
  ball,
  bright,
  xy,
  sector,
  steel,
  orange,
  deg,
  tag,
} from '../lib/solid.js'
import { pillar, rig } from '../lib/assemblies/exhibit.js'
import { gridSurface } from '../lib/assemblies/flexible.js'

export default model({
  refs: [],
  project: 65,
  modern: true,
  cat: '联轴器',
  facets: { motion: ['旋转 → 旋转', '空间复合运动'], purpose: ['动力传递', '导向与支承'], scene: ['汽车'] },
  title: '球笼式等速节',
  type: '旋转 → 旋转',
  desc: '保持架让钢球中心位于轴夹角的平分面，比较输入输出相位。',
  detail:
    '输入壳和输出轴按相同相位转动，钢球中心被保持在两轴夹角的平分面。旋转视图对比两端标线。外滚道作半剖，内外承载面采用球面包络表示。',
  english: {
    title: 'Ball-type CV joint',
    summary: 'A cage keeps the balls in the bisecting plane between the shafts.',
    detail:
      'Compare the phase marks at both ends as the joint bends. The outer housing is sectioned. Spherical envelopes stand in for detailed race grooves.',
  },
  keywords: '轴夹角 滚道半径',
  angle: 23,
  controls: [range('轴夹角', 6, 37, 1, 26, '°'), range('球心节圆半径', 0.92, 1.27, 0.01, 1.13)],
  build(g, [tilt, radius]) {
    bench(g, -2.082, 7.929, 4.712)
    pillar(g, -2.854, -2.082, -0.362, 0, 0.558, 1.116)
    const input = group(g),
      bearing = group(g),
      output = group(g)
    rodX(input, dark, -2.398, 0, 0, 0.325, 2.554)
    rodX(input, iron, -1.577, 0, 0, 0.691, 0.598)
    const outer = radius + 0.239,
      inner = radius - 0.241
    const shell = gridSurface(input, teal, 39, 54)
    shell.reshape((v, w) => {
      const a = v * 2.077,
        b = PI * (0.314 + 1.446 * w)
      return [-outer * cos(a), outer * sin(a) * cos(b), outer * sin(a) * sin(b)]
    })
    const lane = group(bearing)
    lane.rotation.y = PI / 2
    for (const s of [-1, 1]) ring(lane, brass, 0, 0, 0.27 * s, radius + 0.126, radius - 0.137, 0.091, 0.008)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      ball(lane, bright, ...xy(0, 0, radius, a), 0, 0.211)
      sector(lane, brass, 0, 0, 0, radius + 0.133, radius - 0.138, a + 0.328, a + PI / 3 - 0.328, 0.473)
    }
    ball(output, steel, 0, 0, 0, inner)
    rodX(output, orange, 1.968, 0, 0, 0.235, 3.245)
    for (const [o, x] of [
      [input, -3.368],
      [output, 3.263],
    ]) {
      rodX(o, iron, x, 0, 0, 0.535, 0.221)
      rodX(o, brass, x, 0.411, 0, 0.083, 0.271)
    }
    return rig(
      t => {
        const a = tilt * deg
        input.rotation.x = t
        output.rotation.set(t, 0, a, 'ZYX')
        bearing.rotation.set(t, 0, a / 2, 'ZYX')
      },
      tag('球笼', bearing, 0.266, radius, 0.111),
      tag('外滚道', input, -1.065, 0.557, 0.911, -1),
      tag('等速输出轴', output, 2.841, 0.247, 0)
    )
  },
})
