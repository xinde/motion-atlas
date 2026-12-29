import {
  PI,
  TAU,
  cos,
  abs,
  acos,
  clamp,
  round,
  group,
  model,
  range,
  pin,
  bore,
  ring,
  box,
  rodX,
  rodY,
  tag,
  bench,
  steel,
  dark,
  iron,
  bright,
  brass,
  orange,
} from '../lib/solid.js'
import { lateral } from '../lib/bevel.js'
import { bearing } from '../lib/transmission.js'
import { bandFace } from '../lib/assemblies/cam-surfaces.js'

export default model({
  refs: [108],
  cat: '螺旋',
  facets: { motion: ['旋转 → 直线'], purpose: ['往复驱动', '换向', '进给'], scene: ['纺织与缝纫', '机床'] },
  title: '交叉往复丝杠',
  type: '单向旋转 → 自动折返',
  desc: '圆柱表面有左右旋向相反的两道槽。拨销沿其中一条行走，到端部后换入另一条返回。',
  detail:
    '轨道交叉处，实际换向器要靠长形导舌保持当前走向。这里简化成销，按原走向越过中间交点，仅在端部改变方向。一个周期包含完整往返。',
  english: {
    title: 'Reversing lead screw',
    summary:
      'A pin follows one of two opposite-handed grooves along the shaft, then switches grooves at the end to travel back.',
    detail:
      'In a real traverse, an elongated guide tongue keeps the follower on course where the grooves cross. The model uses a pin that continues straight through each crossing and reverses only at the ends. One cycle includes both strokes.',
    keywords: 'level wind|traverse screw|diamond groove',
  },
  controls: [range('单程圈数', 2, 5, 1, 3, ' 圈'), range('行程', 2.384, 3.684, 0.01, 3.264)],
  keywords: '排线器 往复丝杆 菱形槽',
  build(g, [n, L]) {
    const h = -1.72,
      r = 1.063,
      p = L / n,
      Z = L / 2
    bench(g, h, 6.498, 3.266)
    const axis = lateral(g),
      wheel = group(axis)
    for (const i of [-1, 1]) {
      bearing(g, i * 2.675, 0, h)
      ring(wheel, steel, 0, 0, i * (Z + 0.146), r, bore, 0.134)
      box(g, iron, 2.675 * i, 1.19, -0.378, 0.289, 2.38, 0.243)
      box(g, dark, 2.675 * i, 1.899, -0.171, 0.318, 0.329, 0.534)
    }
    pin(axis, 0, 0, -3.071, 3.071)
    ring(wheel, dark, 0, 0, 0, r - 0.171, bore, L + 0.212)
    const gap = 0.071
    for (let j = 0; j < 2 * n + 2; j++) {
      const z = -Z + (j - 1) * p * 0.5
      for (let h = 0; h < 2; h++) {
        const start = h * PI + PI / 2 + (j % 2 ? PI : 0)
        if (h) continue
        const delta = (gap * TAU) / p + 0.002
        const patch = shift => {
          bandFace(
            wheel,
            j % 2 ? steel : iron,
            a => {
              const d = p * (0.5 - abs(a - start - shift) / TAU) - gap
              const z0 = clamp(z - d, -Z - 0.014, Z + 0.014),
                z1 = clamp(z + d, -Z - 0.014, Z + 0.014)
              return [
                [r - 0.18, z0],
                [r - 0.18, z1],
                [r, z1],
                [r, z0],
              ]
            },
            start + shift - PI + delta,
            start + shift + PI - delta,
            67
          )
        }
        if (j) patch(0)
      }
    }
    rodX(g, bright, 0, 1.899, 0, 0.094, 5.604)
    const head = group(g)
    ring(head, orange, 0, 1.899, 0, 0.253, 0.104, 0.519, 0.021).rotation.y = PI / 2
    rodY(head, brass, 0, 1.33, 0, 0.039, 0.75)
    rodY(head, iron, 0, 1.487, 0, 0.094, 0.571)
    return {
      move(t) {
        wheel.rotation.z = n * 2 * t
        head.position.x = -Z + (L * acos(cos(t))) / PI
      },
      labels: [tag('导向销', head, 0, 1.346, 0.104, -1), tag('双向槽', wheel, 0, 0.421, Z + 0.193)],
      metric: '导程 ' + round(p, 3),
    }
  },
})
