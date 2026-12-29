import {
  TAU,
  cos,
  sin,
  ring,
  box,
  rodX,
  orange,
  steel,
  iron,
  bright,
  dark,
  brass,
  bore,
  range,
  model,
  tag,
} from '../lib/solid.js'
import { gearbox } from '../lib/bevel.js'
import { sweep } from '../lib/helix.js'
import { rate, spindle, collar } from '../lib/assemblies/governor-spindle.js'

export default model({
  refs: [147],
  cat: '调速',
  facets: {
    motion: ['状态变化 → 位移', '旋转 → 直线'],
    purpose: ['调速与稳速'],
    scene: ['发动机', '工业传动'],
  },
  title: '翼片阻力调速器',
  type: '翼片滞后 → 横梁抬高',
  desc: '两片翼板受到空气阻力，横梁相对主轴滞后，滚子沿着端面斜坡爬升。',
  detail: '调节相对转速，观察翼板和主轴的夹角。示例按给定角度差计算滚子高度，未模拟真实气动力。',
  english: {
    title: 'Air vane governor',
    summary:
      'Air drag on two vanes makes the crossbar lag behind the shaft. The rollers climb ramps on the rotating face.',
    detail:
      'Vary the relative speed and watch the angular lag between the vanes and the shaft. The model calculates roller height from a prescribed lag angle and omits the aerodynamic forces.',
  },
  controls: [rate, range('斜坡高度', 0.421, 0.982, 0.003, 0.754)],

  build(g, [v, H]) {
    const f = spindle(g),
      u = (v - 0.69) * 1.727 + 0.118
    const wheel = gearbox(f, 0, -1.156)
    ring(wheel, dark, 0, 0, -0.189, 1.742, bore, 0.378)
    sweep(
      wheel,
      iron,
      t => {
        const a = t * TAU,
          h = 0.146 + H * sin(a) ** 2
        return [
          [0.834, 0],
          [0.834, h],
          [1.589, h],
          [1.589, 0],
        ].map(([r, z]) => [r * cos(a), r * sin(a), z])
      },
      198
    )
    const y = -1.156 + 0.146 + H * sin(u) ** 2 + 0.278
    const vane = collar(f, y + 0.391, brass)
    vane.rotation.y = -u
    for (const i of [-1, 1]) {
      rodX(vane, bright, i * 1.117, 0, 0, 0.103, 1.848)
      box(vane, orange, 2.186 * i, 0, 0, 0.763, 1.612, 0.102)
      box(vane, dark, i * 1.173, -0.178, 0, 0.137, 0.369, 0.187)
      rodX(vane, steel, i * 1.173, -0.392, 0, 0.202, 0.276)
    }
    return {
      move(t) {
        f.rotation.y = t * v * 1.64
      },
      labels: [tag('翼片', vane, 2.17, 0.563, 0), tag('斜坡', wheel, -1.273, 0, 0.153, -1, 1)],
    }
  },
})
