import {
  PI,
  deg,
  sin,
  cos,
  group,
  tag,
  ring,
  rodX,
  rodY,
  box,
  ball,
  strut,
  model,
  range,
  round,
  orange,
  brass,
  steel,
  iron,
  dark,
} from '../lib/solid.js'
import { gantry } from '../lib/hoist.js'

export default model({
  refs: [315],
  cat: '钟表',
  facets: {
    motion: ['空间复合运动', '曲线轨迹'],
    purpose: ['计时', '调速与稳速'],
    scene: ['钟表', '教学演示'],
    also: ['空间运动'],
  },
  title: '圆锥摆',
  type: '绕轴运动 → 圆形摆迹',
  desc: '细杆保持倾斜，摆锤在水平面内画圆。转到俯视图，就能看到完整圆周。',
  detail:
    '线长保持不变时，倾角越大，圆周半径越大。下方转臂限定摆锤的位置，本例只演示摆长、倾角和轨迹之间的几何关系。',
  english: {
    title: 'Conical pendulum',
    summary:
      'The rod stays tilted while the bob traces a horizontal circle. Look down from above to see the full path.',
    detail:
      'With a fixed pendulum length, a greater tilt gives a larger circle. The arm below guides the bob. This example shows only how length and tilt determine the geometry of the path.',
  },
  controls: [range('倾角', 12, 38, 1, 28, '°'), range('摆长', 2.714, 3.884, 0.005, 3.519)],

  build(g, [angle, L]) {
    const h = -2.772,
      y = 2.015,
      r = L * sin(angle * deg),
      Y = y - L * cos(angle * deg)
    gantry(g, 6.37, y + 0.324, h, 6.137, -2.723)
    box(g, iron, 0, y + 0.306, -1.317, 0.376, 0.271, 3.028)
    rodY(g, dark, 0, y + 0.228, 0, 0.108, 0.172)
    const f = group(g)
    strut(f, steel, [0, y, 0], [r, Y, 0], 0.041)
    ball(f, brass, 0, y, 0, 0.137)
    ball(f, orange, r, Y, 0, 0.27)
    rodY(f, steel, 0, (h + Y - 0.31) / 2, 0, 0.11, Y - 0.31 - h)
    rodX(f, dark, r / 2, Y - 0.349, 0, 0.089, r + 0.187)
    rodY(f, brass, r, Y - 0.265, 0, 0.068, 0.186)
    const trace = ring(g, brass, 0, Y - 0.683, 0, r + 0.016, r - 0.016, 0.024, 0.005)
    trace.rotation.x = PI / 2
    trace.userData.visual = true
    return {
      move(t) {
        f.rotation.y = t
      },
      labels: [tag('摆锤', f, r, Y, 0), tag('悬点', f, 0, y, 0, -1)],
      metric: '轨迹半径 ' + round(r, 3),
    }
  },
})
