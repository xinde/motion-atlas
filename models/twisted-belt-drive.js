import {
  PI,
  TAU,
  cos,
  sin,
  model,
  range,
  round,
  bench,
  post,
  pulley,
  box,
  rodX,
  tag,
  orange,
  bright,
  dark,
} from '../lib/solid.js'
import { turnwheel, bow, winding, line } from '../lib/assemblies/belt-routing.js'

export default model({
  refs: [11],
  cat: '带传动',
  facets: { motion: ['旋转 → 旋转'], purpose: ['动力传递', '换向'], scene: ['工业传动', '机床'] },
  title: '扭转带传动',
  type: '旋转运动 → 直角换向',
  desc: '带轮轴线相互垂直，两段带在拉直的过程中分别扭转，省去了中间导轮。',
  detail:
    '切换正面和侧面，可以看清两只轮的轴向关系。长跨距有利于减小带子进入带轮时的偏斜。这里用圆截面绳带显示空间路径。',
  english: {
    title: 'Twisted belt drive',
    summary:
      'Two pulleys turn on perpendicular axes. Each free span of the belt twists to meet the next pulley.',
    detail:
      'Switch between front and side views to see how the shafts line up. A longer span reduces the angle at which the belt enters each pulley, allowing the drive to run without intermediate guides. A round cord illustrates the path in space.',
  },
  controls: [range('轴间高度', 2.63, 3.89, 0.01, 3.19), range('上轮半径', 0.49, 0.95, 0.01, 0.71)],

  build(g, [d, a]) {
    const y = -d / 2,
      Y = d / 2,
      h = y - 1.306,
      r = 1.045,
      R = a + 0.057
    bench(g, h, 4.49, 3.75)
    post(g, 0, y, h, -1.308, 0.34)
    const input = pulley(g, 0, y, 0, r - 0.057, orange, 0.522)
    const output = turnwheel(g, 0, Y, 0, a, 'x')
    box(g, dark, -1.58, (Y + h) / 2, 0, 0.329, Y - h + 0.396, 0.433)
    rodX(g, bright, -1.037, Y, 0, 0.103, 1.101)
    // Oblique tangents: both departure vectors must be perpendicular
    // to the two radii in their respective wheel planes.
    let u = 0,
      v = 0
    for (let i = 0; i < 16; i++) {
      u = Math.asin(r / (d - R * sin(v)))
      v = Math.asin(R / (d - r * sin(u)))
    }
    const lower = bow(0, y, r, PI - u, TAU + u),
      upper = f => {
        const phi = (PI + 2 * v) * f - v
        return [0, Y + R * sin(phi), -R * cos(phi)]
      }
    winding(g, [lower, line(lower(1), upper(0)), upper, line(upper(1), lower(0))])
    return {
      move(t) {
        input.rotation.z = t
        output.rotation.z = (t * r) / R
      },
      labels: [tag('扭转带', g, -0.5, 0, R / 2, -1), tag('横轴', output, 0, 0, 0.4)],
      metric: '输出转速比 ' + round(r / R, 3),
    }
  },
})
