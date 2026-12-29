import { range, model } from '../lib/solid.js'
import { liftPair } from '../lib/assemblies/cam-lift.js'

export default model({
  refs: [130],
  cat: '凸轮',
  facets: { motion: ['旋转 → 摆动'], purpose: ['切削与成形', '增力'], scene: ['金属加工'], also: ['连杆'] },
  title: '凸轮杠杆剪',
  type: '连续旋转 → 钳口开合',
  desc: '转盘抬起杠杆长臂，支点另一侧的上刃随之下降。',
  detail:
    '比较锤杆和剪刃相对支点的位置。这里输入和输出分列两侧，凸轮上升时剪刃反而向下。模型省略材料变形和实际切削。',
  english: {
    title: 'Cam-operated shears',
    summary:
      'A rotating cam lifts the long arm of a lever. On the other side of the pivot, the upper blade moves down.',
    detail:
      'Compare the positions of the hammer and shear blade relative to their pivots. Here the input and output act on opposite sides, so a rising cam lowers the blade. The model omits material deformation and cutting.',
  },
  controls: [range('凸轮升程', 0.252, 0.612, 0.01, 0.452), range('凸起数', 1, 2, 1, 1, ' 个')],

  build(g, [h, n]) {
    return liftPair(g, n, h, true)
  },
})
